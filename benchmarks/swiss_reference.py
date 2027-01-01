#!/usr/bin/env python3
"""Generate independent Swiss Ephemeris 3 reference positions for synthetic vectors."""
from __future__ import annotations
import json
from datetime import datetime, timezone
from pathlib import Path
import swisseph3 as swe

ROOT = Path(__file__).resolve().parent
REPORT = ROOT / "results" / "latest.json"
BODIES = {
    "Sun": swe.SE_SUN, "Moon": swe.SE_MOON, "Mercury": swe.SE_MERCURY,
    "Venus": swe.SE_VENUS, "Mars": swe.SE_MARS, "Jupiter": swe.SE_JUPITER,
    "Saturn": swe.SE_SATURN, "Rahu_mean": swe.SE_MEAN_NODE,
    "Rahu_true": swe.SE_TRUE_NODE,
}
FLAGS = swe.SEFLG_SWIEPH | swe.SEFLG_SIDEREAL | swe.SEFLG_SPEED

def angular_difference(a, b):
    if a is None or b is None:
        return None
    d = abs(a - b) % 360.0
    return min(d, 360.0 - d)

def longitude_for(jd_ut, body):
    values, returned_flags = swe.calc_ut(jd_ut, body, FLAGS)
    if not (returned_flags & swe.SEFLG_SIDEREAL):
        raise RuntimeError(f"Swiss Ephemeris did not return sidereal coordinates for body {body}")
    return float(values[0] % 360.0), float(values[3])

def main():
    report = json.loads(REPORT.read_text(encoding="utf-8"))
    swe.set_sid_mode(swe.SE_SIDM_LAHIRI, 0, 0)
    reference_vectors = []
    for vector in report["vectors"]:
        utc = datetime.fromisoformat(vector["utc"].replace("Z", "+00:00")).astimezone(timezone.utc)
        hour = utc.hour + utc.minute / 60.0 + (utc.second + utc.microsecond / 1_000_000) / 3600.0
        jd_ut = swe.julday(utc.year, utc.month, utc.day, hour, swe.SE_GREG_CAL)
        planets = {}
        for name, body in BODIES.items():
            longitude, speed = longitude_for(jd_ut, body)
            planets[name] = {"longitude": longitude, "dailyMotionDegrees": speed}
        # Placidus is a documented Swiss house code; only Ascendant is consumed.
        _cusps, ascmc = swe.houses_ex(
            jd_ut, swe.SEFLG_SIDEREAL, float(vector["coordinates"][0]),
            float(vector["coordinates"][1]), b"P"
        )
        ascendant = float(ascmc[0] % 360.0)
        reference = {
            "id": vector["id"], "julianDayUT": jd_ut, "ayanamsa": "Lahiri",
            "coordinateFrame": "geocentric ecliptic longitude",
            "ephemeris": "Swiss Ephemeris 3 embedded ephemeris data",
            "ascendantLongitude": ascendant, "planets": planets,
        }
        reference_vectors.append(reference)
        candidate = vector.get("prisri", {})
        candidate_planets = candidate.get("planets", {}) if isinstance(candidate, dict) else {}
        comparisons = {}
        aliases = {name: [name, name.lower()] for name in
                   ("Sun", "Moon", "Mercury", "Venus", "Mars", "Jupiter", "Saturn")}
        for ref_name, keys in aliases.items():
            item = next((candidate_planets[k] for k in keys if k in candidate_planets), None)
            candidate_lon = item.get("longitude") if isinstance(item, dict) else None
            comparisons[ref_name] = angular_difference(candidate_lon, planets[ref_name]["longitude"])
        asc = candidate.get("ascendant", {}) if isinstance(candidate, dict) else {}
        comparisons["Ascendant"] = angular_difference(
            asc.get("longitude") if isinstance(asc, dict) else None, ascendant
        )
        vector["swissEphemerisReference"] = reference
        vector["prisriVsSwissDifferenceDegrees"] = comparisons
    report["reference"] = {
        "engine": "Swiss Ephemeris 3", "pythonBinding": "pyswisseph3==3.2.1",
        "libraryVersion": swe.version, "siderealMode": "Lahiri",
        "flags": ["SEFLG_SWIEPH", "SEFLG_SIDEREAL", "SEFLG_SPEED"],
        "nodeConvention": "mean and true nodes reported separately",
        "license": "AGPL-3.0-or-later OR Swiss Ephemeris Professional License",
        "purpose": "independent CI reference only; not bundled into or used by the production site",
        "note": "A comparison baseline, not a claim that astrological interpretation is scientifically validated.",
        "vectors": reference_vectors,
    }
    report["status"] = "three-way-reference-comparison; production engine not approved"
    REPORT.write_text(json.dumps(report, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"Swiss Ephemeris {swe.version}: reference positions generated for {len(reference_vectors)} vectors")

if __name__ == "__main__":
    main()
