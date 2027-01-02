#!/usr/bin/env python3
"""Cross-check candidate boundary brackets against Swiss Ephemeris 3."""
import json, math
from datetime import datetime, timezone, timedelta
from pathlib import Path
import swisseph3 as swe

ROOT = Path(__file__).resolve().parent
SOURCE = ROOT / "results" / "boundary-events.json"
OUTPUT = ROOT / "results" / "boundary-reference.json"
DIVISIONS = {"rashi": 12, "nakshatra": 27, "pada": 108}

def jd_for(value):
    dt = datetime.fromisoformat(value.replace("Z", "+00:00")).astimezone(timezone.utc)
    hour = dt.hour + dt.minute/60 + (dt.second + dt.microsecond/1e6)/3600
    return swe.julday(dt.year, dt.month, dt.day, hour, swe.SE_GREG_CAL)

def reference_sector(event, instant):
    jd = jd_for(instant)
    if event["body"] == "Ascendant":
        _cusps, ascmc = swe.houses_ex(jd, float(event["latitude"]), float(event["longitude"]), b"W", swe.SEFLG_SIDEREAL)
        longitude = float(ascmc[0] % 360)
    else:
        body = {"Sun": swe.SE_SUN, "Moon": swe.SE_MOON}[event["body"]]
        values, flags = swe.calc_ut(jd, body, swe.SEFLG_SWIEPH | swe.SEFLG_SIDEREAL)
        if not (flags & swe.SEFLG_SIDEREAL):
            raise RuntimeError("Swiss Ephemeris did not return sidereal longitude")
        longitude = float(values[0] % 360)
    return int(longitude // (360.0 / DIVISIONS[event["kind"]]))

def main():
    swe.set_sid_mode(swe.SE_SIDM_LAHIRI, 0, 0)
    source = json.loads(SOURCE.read_text(encoding="utf-8"))
    results = []
    for event in source["events"]:
        crossing = datetime.fromisoformat(event["crossingUtc"].replace("Z", "+00:00"))
        before_time = (crossing - timedelta(seconds=60)).isoformat().replace("+00:00", "Z")
        after_time = (crossing + timedelta(seconds=60)).isoformat().replace("+00:00", "Z")
        before = reference_sector(event, before_time)
        after = reference_sector(event, after_time)
        divisions = DIVISIONS[event["kind"]]
        candidate_before, candidate_after = int(event["before"]), int(event["after"])
        # Candidate and Swiss classifications must agree on both sides of the boundary.
        passed = before == candidate_before and after == candidate_after and before != after
        results.append({"id": event["id"], "body": event["body"], "place": event["place"],
                        "kind": event["kind"], "candidateBefore": candidate_before,
                        "candidateAfter": candidate_after, "swissBefore": before,
                        "swissAfter": after, "referenceOffsetSeconds": 60, "passed": passed})
    failures = [item for item in results if not item["passed"]]
    report = {"schemaVersion": 1, "reference": "Swiss Ephemeris 3, Lahiri sidereal",
              "method": "Compare classifications 60 seconds before and after each candidate crossing.",
              "eventsChecked": len(results), "passed": len(results)-len(failures),
              "failed": len(failures), "allPassed": not failures, "events": results}
    OUTPUT.write_text(json.dumps(report, indent=2, ensure_ascii=False)+"\n", encoding="utf-8")
    print(f"Swiss boundary cross-check: {report['passed']}/{report['eventsChecked']} passed")
    if failures:
        print("Failures:", json.dumps(failures[:10], ensure_ascii=False))
        raise SystemExit(1)

if __name__ == "__main__":
    main()
