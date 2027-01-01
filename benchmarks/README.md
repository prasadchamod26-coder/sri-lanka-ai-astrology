# Phase 3 — calculation benchmark harness

This folder captures deterministic outputs from two JavaScript candidates and compares them against an independent Swiss Ephemeris reference. It does **not** select a production engine.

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

The runner writes `results/latest.json`. It records UTC instants derived from synthetic local wall-clock inputs using IANA `Asia/Colombo`, coordinates, raw candidate outputs, Swiss Ephemeris 3 sidereal positions, ascendant and angular differences.

## Candidate scope

- `@prisri/jyotish@1.1.15`: Vedic chart API; ISC package metadata; depends on Astronomy Engine.
- `vedic-ephemeris` (MIT; pinned to source commit `e7db9a8`): lightweight Lahiri planetary-position implementation. The pinned source does **not** export the README-documented `getAscendant`; ascendant comparison against this candidate remains disabled.
- `pyswisseph3==3.2.1` / Swiss Ephemeris 3: independent CI reference only. It is dual-licensed under AGPL-3.0-or-later or the Swiss Ephemeris Professional License. It is isolated to the benchmark workflow and is **not** bundled into the website or production application. Commercial production use requires a separate licence review and decision.

## Reference conventions

- Sidereal zodiac, Lahiri ayanamsa.
- Geocentric ecliptic longitude using `SEFLG_SWIEPH | SEFLG_SIDEREAL | SEFLG_SPEED`.
- Mean and true lunar nodes are reported separately.
- Ascendant is computed from the vector's UTC instant and coordinates in sidereal mode. Swiss Ephemeris' documented Placidus house call is used only to obtain the ascendant; house cusps are not compared.
- The report records the Python binding and Swiss Ephemeris library versions, settings and daily motion.
- Angular differences are shortest-arc degrees. They are comparison diagnostics, not accuracy scores by themselves.

## Important limits

- `vectors.json` contains synthetic inputs, not fabricated expected planetary positions.
- Swiss Ephemeris is independent of the current JavaScript candidate dependency tree, but its settings and results still require review and a second independently prepared reference set before production acceptance.
- Do not infer accuracy from agreement between candidates. For discrepancies, first confirm matching time, coordinate frame, ayanamsa, node convention and ephemeris flags.
- The CI reference dependency is AGPL/professional dual-licensed. Keep it isolated from the production bundle; obtain qualified legal review before any commercial use in the deployed service.
- No birth details are sent to a server. All vectors are synthetic public city/time test inputs.

## Time-zone coverage

The helper resolves local wall-clock input using the runtime's IANA time-zone database and rejects nonexistent or ambiguous local times. Tests include Sri Lanka's historical UTC+06:00 period and the 2006 return to UTC+05:30. It does not hard-code today's offset.

## Acceptance gates before engine selection

1. CI tests pass on supported Node and Python versions.
2. All vectors have reproducible independent reference outputs.
3. Planetary longitudes, ascendant, nakshatra/pada, node convention and house system meet documented tolerances.
4. Boundary, leap-day, historical timezone and missing/ambiguous-time behavior is verified.
5. Exact source commits, package tarballs, transitive dependency licences and commercial-use implications are reviewed.
6. A second reference dataset or qualified software review confirms conventions and selected vectors.
7. Only after these gates, select an engine and implement a replaceable adapter.

Astrology interpretations remain cultural/traditional content, not scientifically validated predictions.
