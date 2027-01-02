#!/usr/bin/env python3
"""Generate independent Swiss Ephemeris 3 reference positions and compare candidates."""
from __future__ import annotations
import json
import math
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
ALIASES = {
    "Sun": ("Sun", "sun"), "Moon": ("Moon", "moon"),
    "Mercury": ("Mercury", "mercury"), "Venus": ("Venus", "venus"),
    "Mars": ("Mars", "mars"), "Jupiter": ("Jupiter", "jupiter"),
    "Saturn": ("Saturn", "saturn"),
}
def angular_difference(a, b):
    if a is None or b is None or not math.isfinite(float(a)) or not math.isfinite(float(b)):
        return None
    d = abs(float(a) - float(b)) % 360.0
    return min(d, 360.0 - d)
def longitude_for(jd_ut, body):
    values, returned_flags = swe.calc_ut(jd_ut, body, FLAGS)
    if not (returned_flags & swe.SEFLG_SIDEREAL):
        raise RuntimeError(f"Swiss Ephemeris did not return sidereal coordinates for body {body}")
    return float(values[0] % 360.0), float(values[3])
def candidate_longitude(candidate, body):
    planets = candidate.get("planets", {}) if isinstance(candidate, dict) else {}
    keys = ALIASES.get(body, (body, body.lower()))
    item = next((planets[k] for k in keys if k in planets), None)
    if isinstance(item, dict):
        value = item.get("longitude", item.get("siderealLon", item.get("siderealLongitude")))
        if value is not None:
            return float(value) % 360.0
    if body == "Rahu_mean":
        item = next((planets[k] for k in ("Rahu", "rahu", "Rahu_mean", "RahuMean") if k in planets), None)
        if isinstance(item, dict):
            value = item.get("longitude", item.get("siderealLon", item.get("siderealLongitude")))
            return float(value) % 360.0 if value is not None else None
    if body == "Ketu_mean":
        rahu = candidate_longitude(candidate, "Rahu_mean")
        return (rahu + 180.0) % 360.0 if rahu is not None else None
    return None
def sector(longitude, divisions):
    return int((float(longitude) % 360.0) // (360.0 / divisions))

def whole_sign_house(planet_longitude, ascendant_longitude):
    return (sector(planet_longitude, 12) - sector(ascendant_longitude, 12)) % 12 + 1

def candidate_comparisons(candidate, reference_planets, reference_ascendant=None):
    out = {}
    for body in ("Sun", "Moon", "Mercury", "Venus", "Mars", "Jupiter", "Saturn"):
        out[body] = angular_difference(candidate_longitude(candidate, body), reference_planets[body]["longitude"])
    rahu = candidate_longitude(candidate, "Rahu_mean")
    ketu = candidate_longitude(candidate, "Ketu_mean")
    out["Rahu_mean"] = angular_difference(rahu, reference_planets["Rahu_mean"]["longitude"])
    expected_ketu = (reference_planets["Rahu_mean"]["longitude"] + 180.0) % 360.0
    out["Ketu_mean"] = angular_difference(ketu, expected_ketu)
    out["Rahu_true"] = angular_difference(candidate_longitude(candidate, "Rahu_true"), reference_planets["Rahu_true"]["longitude"])
    if reference_ascendant is not None:
        asc = candidate.get("ascendant", {}) if isinstance(candidate, dict) else {}
        value = asc.get("longitude") if isinstance(asc, dict) else None
        out["Ascendant"] = angular_difference(value, reference_ascendant)
    return out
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
        _cusps, ascmc = swe.houses_ex(
            jd_ut, float(vector["coordinates"][0]), float(vector["coordinates"][1]),
            b"W", swe.SEFLG_SIDEREAL
        )
        ascendant = float(ascmc[0] % 360.0)
        reference = {
            "id": vector["id"], "julianDayUT": jd_ut, "ayanamsa": "Lahiri",
            "coordinateFrame": "geocentric ecliptic longitude",
            "ephemeris": "Swiss Ephemeris 3 embedded ephemeris data",
            "ascendantLongitude": ascendant, "planets": planets,
        }
        reference_vectors.append(reference)
        vector["swissEphemerisReference"] = reference
        vector["prisriVsSwissDifferenceDegrees"] = candidate_comparisons(
            vector.get("prisri", {}), planets, ascendant
        )
        vector["vedicEphemerisVsSwissDifferenceDegrees"] = candidate_comparisons(
            vector.get("vedicEphemeris", {}), planets
        )
    body_names = ("Sun", "Moon", "Mercury", "Venus", "Mars", "Jupiter", "Saturn", "Rahu_mean", "Ketu_mean", "Rahu_true")
    maxima = {}
    classification_mismatches = {"rashi": 0, "nakshatra": 0, "pada": 0, "wholeSignHouse": 0}
    compared_positions = 0
    for vector in report["vectors"]:
        candidate = vector.get("prisri", {})
        reference = vector["swissEphemerisReference"]
        candidate_asc = candidate.get("ascendant", {}).get("longitude")
        reference_asc = reference["ascendantLongitude"]
        positions = {"Ascendant": (candidate_asc, reference_asc)}
        for body in body_names:
            positions[body] = (
                candidate_longitude(candidate, body),
                reference["planets"][body]["longitude"] if body in reference["planets"] else (
                    (reference["planets"]["Rahu_mean"]["longitude"] + 180.0) % 360.0 if body == "Ketu_mean" else None
                )
            )
        for name, (candidate_lon, reference_lon) in positions.items():
            if candidate_lon is None or reference_lon is None:
                continue
            compared_positions += 1
            difference = angular_difference(candidate_lon, reference_lon)
            maxima[name] = max(maxima.get(name, 0.0), difference)
            for label, divisions in (("rashi", 12), ("nakshatra", 27), ("pada", 108)):
                if sector(candidate_lon, divisions) != sector(reference_lon, divisions):
                    classification_mismatches[label] += 1
            if name != "Ascendant":
                if whole_sign_house(candidate_lon, candidate_asc) != whole_sign_house(reference_lon, reference_asc):
                    classification_mismatches["wholeSignHouse"] += 1
    report["validationSummary"] = {
        "method": "Candidate longitude compared with Swiss Ephemeris Lahiri geocentric longitude; whole-sign house index derived from ascendant and planet sign.",
        "vectors": len(report["vectors"]),
        "positionsCompared": compared_positions,
        "maximumAngularDifferenceDegrees": maxima,
        "classificationMismatches": classification_mismatches,
        "angularAcceptanceThresholdDegrees": 0.01,
        "angularPositionsWithinThreshold": all(value <= 0.01 for value in maxima.values()),
        "allDerivedClassificationsMatch": all(value == 0 for value in classification_mismatches.values()),
        "notProductionCertification": True
    }
    report["reference"] = {
        "engine": "Swiss Ephemeris 3", "pythonBinding": "pyswisseph3==3.2.1",
        "libraryVersion": swe.version, "siderealMode": "Lahiri",
        "flags": ["SEFLG_SWIEPH", "SEFLG_SIDEREAL", "SEFLG_SPEED"],
        "nodeConvention": "mean and true nodes reported separately; Ketu_mean = Rahu_mean + 180 degrees",
        "license": "AGPL-3.0-or-later OR Swiss Ephemeris Professional License",
        "purpose": "independent CI reference only; not bundled into or used by the production site",
        "note": "A numerical comparison baseline, not proof that astrology interpretation is scientifically validated.",
        "vectors": reference_vectors,
    }
    report["status"] = "expanded-three-way-reference-comparison; production engine not approved"
    REPORT.write_text(json.dumps(report, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"Swiss Ephemeris {swe.version}: reference positions generated for {len(reference_vectors)} vectors")
if __name__ == "__main__":
    main()
