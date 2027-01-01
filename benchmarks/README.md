# Phase 3 — expanded calculation benchmark harness

This folder captures deterministic outputs from two JavaScript candidates and compares each against an isolated Swiss Ephemeris reference. It does **not** select a production engine.

## Run

```sh
cd benchmarks
npm install
npm test
npm run benchmark
python -m pip install -r requirements-reference.txt
python swiss_reference.py
python -m unittest test_swiss_reference.py
```

The runner writes `results/latest.json`. The matrix now contains 40+ synthetic Sri Lankan inputs spanning 1900–2026, 12 Sri Lankan city coordinates, leap dates, midnight-adjacent times, the 1996–2006 historical UTC+06:00 period, the April 2006 offset transition, and seasonal/nakshatra/sign boundary sampling windows. The boundary windows are sampling cases, not assertions that an exact transition occurs at those timestamps.

## Candidate scope

- `@prisri/jyotish@1.1.15`: Vedic chart API; ISC package metadata; depends on Astronomy Engine.
- `vedic-ephemeris` (MIT; pinned to source commit `e7db9a8`): lightweight Lahiri planetary-position implementation. The pinned source does **not** export the README-documented `getAscendant`; ascendant comparison is therefore not claimed for this candidate.
- `pyswisseph3==3.2.1` / Swiss Ephemeris 3: independent CI reference only. It is dual-licensed under AGPL-3.0-or-later or the Swiss Ephemeris Professional License. It is isolated to the benchmark workflow and is **not** bundled into the website or production application. Commercial production use requires a separate licence review and decision.

## Reference conventions

- Sidereal zodiac, Lahiri ayanamsa.
- Geocentric ecliptic longitude using `SEFLG_SWIEPH | SEFLG_SIDEREAL | SEFLG_SPEED`.
- Mean and true lunar nodes are reported separately. Mean Ketu is derived as mean Rahu + 180°; it is never compared directly to true Rahu.
- Swiss reference ascendant is computed from the vector UTC instant and coordinates in sidereal mode using whole-sign house code; only the ascendant is compared, not house cusps.
- Both JavaScript candidates now receive explicit Swiss comparisons for Sun, Moon, Mercury, Venus, Mars, Jupiter, Saturn, mean Rahu/Ketu and true Rahu. Ascendant is compared only where candidate output supports it.
- Angular differences are shortest-arc degrees. They are diagnostics, not accuracy scores by themselves.

## Important limits

- `vectors.json` contains synthetic inputs, not authoritative expected astrology positions.
- The Swiss reference is independent of the current JavaScript candidate dependency tree, but still needs a second independently prepared reference set or qualified review before production acceptance.
- For discrepancies, first confirm time, coordinate frame, ayanamsa, node convention and ephemeris flags. A null delta means the candidate does not expose that body in a recognized shape; it is not a zero error.
- The CI reference dependency is AGPL/professional dual-licensed. Keep it isolated from the production bundle; obtain qualified legal review before commercial deployment.
- No user birth details are sent to a server. All vectors are synthetic public city/time test inputs.

## Time-zone coverage

The helper resolves local wall-clock input using the runtime IANA time-zone database and rejects nonexistent or ambiguous local times. Tests include Sri Lanka's historical UTC+06:00 period and the 2006 repeated half-hour wall-clock interval. It does not hard-code today's offset.

## Acceptance gates before engine selection

1. CI tests pass on supported Node and Python versions.
2. All vectors have reproducible independent reference outputs.
3. Planetary longitudes, ascendant, nakshatra/pada, node convention and house system meet documented tolerances.
4. Boundary, leap-day, historical timezone and missing/ambiguous-time behavior is verified.
5. Exact source commits, package tarballs, transitive dependency licences and commercial-use implications are reviewed.
6. A second reference dataset or qualified software review confirms conventions and selected vectors.
7. Only after these gates, select an engine and implement a replaceable adapter.

Astrology interpretations remain cultural/traditional content, not scientifically validated predictions.
