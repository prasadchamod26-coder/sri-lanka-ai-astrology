#!/usr/bin/env python3
"""Cross-check the nine IMD planetary nakshatra transitions with Swiss Ephemeris.

This is a diagnostic only: it separates candidate-engine error from differences
between the published IMD convention and the Lahiri mode in Swiss Ephemeris.
It does not silently alter tolerances or certify a production engine.
"""
from __future__ import annotations

import json
import math
from datetime import datetime, timezone
from pathlib import Path

import swisseph3 as swe

ROOT = Path(__file__).resolve().parent
INPUT = ROOT / "results" / "official-planetary-transits.json"
OUTPUT = ROOT / "results" / "official-planetary-transits-swiss.json"
BODY_IDS = {"Sun": swe.SE_SUN, "Jupiter": swe.SE_JUPITER, "Saturn": swe.SE_SATURN}
FLAGS = swe.SEFLG_SWIEPH | swe.SEFLG_SIDEREAL | swe.SEFLG_SPEED
NAKSHATRA_WIDTH = 360.0 / 27.0
DAY_MS = 86_400_000
JD_UNIX_EPOCH = 2440587.5


def parse_utc(value: str) -> datetime:
    return datetime.fromisoformat(value.replace("Z", "+00:00")).astimezone(timezone.utc)


def unix_ms(value: str) -> int:
    return round(parse_utc(value).timestamp() * 1000)


def julian_day_ut(timestamp_ms: int) -> float:
    return timestamp_ms / DAY_MS + JD_UNIX_EPOCH


def normalize(value: float) -> float:
    return value % 360.0


def nakshatra_index(timestamp_ms: int, body: str) -> int:
    values, returned_flags = swe.calc_ut(julian_day_ut(timestamp_ms), BODY_IDS[body], FLAGS)
    if not (returned_flags & swe.SEFLG_SIDEREAL):
        raise RuntimeError(f"Swiss Ephemeris did not return sidereal longitude for {body}")
    return math.floor(normalize(float(values[0])) / NAKSHATRA_WIDTH) + 1


def crossing_ms(published_ms: int, body: str, before_index: int, after_index: int) -> int:
    lo, hi = published_ms - 3 * 60 * 60 * 1000, published_ms + 3 * 60 * 60 * 1000
    actual_before = nakshatra_index(lo, body)
    actual_after = nakshatra_index(hi, body)
    if actual_before != before_index or actual_after != after_index:
        raise AssertionError(
            f"{body} expected {before_index}->{after_index}, Swiss gives "
            f"{actual_before}->{actual_after} around {datetime.fromtimestamp(published_ms/1000, timezone.utc).isoformat()}"
        )
    while hi - lo > 1000:
        mid = (lo + hi) // 2
        if nakshatra_index(mid, body) == before_index:
            lo = mid
        else:
            hi = mid
    return (lo + hi) // 2


def iso_utc(timestamp_ms: int) -> str:
    return datetime.fromtimestamp(timestamp_ms / 1000, timezone.utc).isoformat().replace("+00:00", "Z")


def main() -> None:
    report = json.loads(INPUT.read_text(encoding="utf-8"))
    swe.set_sid_mode(swe.SE_SIDM_LAHIRI, 0, 0)
    results = []
    for item in report["results"]:
        published_ms = unix_ms(item["publishedIst"])
        swiss_ms = crossing_ms(
            published_ms, item["body"],
            item["fromNakshatraIndex"], item["toNakshatraIndex"]
        )
        candidate_ms = unix_ms(item["candidateUtc"])
        jd_published = julian_day_ut(published_ms)
        candidate_ayanamsa = float(item["candidateAyanamsaDegreesAtPublished"])
        swiss_ayanamsa = float(swe.get_ayanamsa_ut(jd_published))
        ayanamsa_delta_arcseconds = (candidate_ayanamsa - swiss_ayanamsa) * 3600.0
        candidate_tropical = float(item["candidateTropicalLongitudeAtPublished"])
        candidate_sidereal = float(item["candidateSiderealLongitudeAtPublished"])
        swiss_tropical_values, _ = swe.calc_ut(jd_published, BODY_IDS[item["body"]], swe.SEFLG_SWIEPH | swe.SEFLG_SPEED)
        swiss_tropical_nonut_values, _ = swe.calc_ut(
            jd_published, BODY_IDS[item["body"]], swe.SEFLG_SWIEPH | swe.SEFLG_SPEED | swe.SEFLG_NONUT
        )
        swiss_sidereal_values, _ = swe.calc_ut(jd_published, BODY_IDS[item["body"]], FLAGS)
        swiss_sidereal_nonut_values, _ = swe.calc_ut(
            jd_published, BODY_IDS[item["body"]], FLAGS | swe.SEFLG_NONUT
        )
        swiss_tropical = float(swiss_tropical_values[0] % 360.0)
        swiss_tropical_nonut = float(swiss_tropical_nonut_values[0] % 360.0)
        swiss_sidereal = float(swiss_sidereal_values[0] % 360.0)
        swiss_sidereal_nonut = float(swiss_sidereal_nonut_values[0] % 360.0)
        swiss_sidereal_speed_deg_per_day = float(swiss_sidereal_values[3])
        tropical_delta_arcseconds = ((candidate_tropical - swiss_tropical + 180.0) % 360.0 - 180.0) * 3600.0
        tropical_nonut_delta_arcseconds = ((candidate_tropical - swiss_tropical_nonut + 180.0) % 360.0 - 180.0) * 3600.0
        sidereal_delta_arcseconds = ((candidate_sidereal - swiss_sidereal + 180.0) % 360.0 - 180.0) * 3600.0
        sidereal_nonut_delta_arcseconds = ((candidate_sidereal - swiss_sidereal_nonut + 180.0) % 360.0 - 180.0) * 3600.0
        angular_residual_arcseconds = abs(sidereal_delta_arcseconds)
        time_equivalent_seconds = (
            angular_residual_arcseconds / 3600.0 / abs(swiss_sidereal_speed_deg_per_day) * 86400.0
            if abs(swiss_sidereal_speed_deg_per_day) > 1e-9 else None
        )
        sidereal_nonut_delta_arcseconds = ((candidate_sidereal - swiss_sidereal_nonut + 180.0) % 360.0 - 180.0) * 3600.0
        results.append({
            "id": item["id"],
            "body": item["body"],
            "publishedIst": item["publishedIst"],
            "publishedUtc": iso_utc(published_ms),
            "candidateUtc": item["candidateUtc"],
            "swissEphemerisUtc": iso_utc(swiss_ms),
            "candidateMinusSwissSeconds": (candidate_ms - swiss_ms) / 1000,
            "swissMinusOfficialSeconds": (swiss_ms - published_ms) / 1000,
            "candidateMinusOfficialSeconds": (candidate_ms - published_ms) / 1000,
            "candidateAyanamsaDegrees": candidate_ayanamsa,
            "swissAyanamsaDegrees": swiss_ayanamsa,
            "candidateMinusSwissAyanamsaArcseconds": ayanamsa_delta_arcseconds,
            "candidateTropicalLongitudeAtPublished": candidate_tropical,
            "swissTropicalLongitudeAtPublished": swiss_tropical,
            "candidateMinusSwissTropicalArcseconds": tropical_delta_arcseconds,
            "swissTropicalNoNutationLongitude": swiss_tropical_nonut,
            "candidateMinusSwissTropicalNoNutationArcseconds": tropical_nonut_delta_arcseconds,
            "candidateSiderealLongitudeAtPublished": candidate_sidereal,
            "swissSiderealLongitudeAtPublished": swiss_sidereal,
            "candidateMinusSwissSiderealArcseconds": sidereal_delta_arcseconds,
            "candidateSwissAngularResidualArcseconds": angular_residual_arcseconds,
            "swissSiderealSpeedDegreesPerDay": swiss_sidereal_speed_deg_per_day,
            "angularResidualTimeEquivalentSecondsAtSwissSpeed": time_equivalent_seconds,
            "swissSiderealNoNutationLongitude": swiss_sidereal_nonut,
            "candidateMinusSwissSiderealNoNutationArcseconds": sidereal_nonut_delta_arcseconds,
            "interpretation": (
                "angular residual exceeds 30 arcseconds; investigate candidate implementation"
                if angular_residual_arcseconds > 30.0
                else "angular positions agree within 30 arcseconds; a large crossing-time offset can be amplified by slow planetary motion"
                if abs(candidate_ms - swiss_ms) > 60_000
                else "candidate and Swiss angular positions agree within 30 arcseconds"
            ),
        })
    report_out = {
        "schemaVersion": 1,
        "source": report["source"],
        "independentReference": "Swiss Ephemeris 3, SE_SIDM_LAHIRI, geocentric sidereal ecliptic longitude",
        "pythonBinding": "pyswisseph3==3.2.1",
        "purpose": "diagnose whether the two flagged Jupiter differences originate in the JS candidate or in the official-reference convention",
        "notProductionCertification": True,
        "results": results,
        "summary": {
            "tested": len(results),
            "candidateSwissWithin30Arcseconds": sum(x["candidateSwissAngularResidualArcseconds"] <= 30.0 for x in results),
            "swissOfficialWithinFifteenMinutes": sum(abs(x["swissMinusOfficialSeconds"]) <= 900 for x in results),
            "angularAccuracyThresholdArcseconds": 30.0,
            "review": [x["id"] for x in results if x["candidateSwissAngularResidualArcseconds"] > 30.0],
        },
    }
    OUTPUT.write_text(json.dumps(report_out, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print("Swiss Ephemeris official-transit diagnosis:", report_out["summary"])
    for item in results:
        print(item["id"], "candidate-Swiss(s)=", item["candidateMinusSwissSeconds"],
              "Swiss-official(s)=", item["swissMinusOfficialSeconds"],
              "ayanamsa-delta(arcsec)=", item["candidateMinusSwissAyanamsaArcseconds"],
              "tropical-delta(arcsec)=", item["candidateMinusSwissTropicalArcseconds"],
              "tropical-no-nutation-delta(arcsec)=", item["candidateMinusSwissTropicalNoNutationArcseconds"],
              "sidereal-delta(arcsec)=", item["candidateMinusSwissSiderealArcseconds"],
              "sidereal-speed(deg/day)=", item["swissSiderealSpeedDegreesPerDay"],
              "angular-time-equivalent(s)=", item["angularResidualTimeEquivalentSecondsAtSwissSpeed"],
              "sidereal-no-nutation-delta(arcsec)=", item["candidateMinusSwissSiderealNoNutationArcseconds"])


if __name__ == "__main__":
    main()
