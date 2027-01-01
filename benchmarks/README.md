# Phase 3 — astrology calculation benchmark

The harness captures two JavaScript candidates, compares them with an isolated Swiss Ephemeris reference, and locates candidate rashi/nakshatra/pada transitions. No production engine is approved.

## Run

```sh
npm install
npm test
npm run benchmark
node boundary-events.mjs
node --test boundary-events.test.mjs
python -m pip install -r requirements-reference.txt
python swiss_reference.py
python -m unittest test_swiss_reference.py
```

There are 43 synthetic Sri Lankan inputs spanning 1900–2026 and 12 city coordinates. The boundary harness scans selected 2025 Sun and Moon windows and bisects detected 30° rashi, 13°20′ nakshatra and 3°20′ pada transitions to 100 ms, then checks classification on either side.

## Reference conventions

- Swiss Ephemeris 3, Lahiri sidereal, geocentric ecliptic longitude.
- Mean and true lunar nodes are distinct; mean Ketu = mean Rahu + 180°.
- Swiss Ephemeris is CI-only and dual-licensed AGPL-3.0-or-later or Professional License; commercial use requires legal review.
- NASA/JPL Horizons is being evaluated as an independent calculation-service cross-check, **not as an independent underlying ephemeris dataset**. Swiss Ephemeris 3's default compressed ephemeris is based on JPL DE441, and Horizons currently uses DE440/441. This can test coordinate transformations, time handling and independent software paths, but does not independently validate the underlying planetary observations or dynamical solution. See `docs/independent-reference-jpl-horizons.md`.

## Limitations

- Synthetic inputs are not authoritative expected charts.
- Candidate-driven boundary events are diagnostics, not independent certification.
- No user birth details are sent to a server.
- No production code or public website uses the Swiss reference.
- This work does not validate astrology as a scientific predictive method.

## Production acceptance gates

1. Stable CI and reproducible reference outputs.
2. Independent planetary and ascendant comparisons within documented tolerances.
3. Independently verified rashi/nakshatra/pada transition times.
4. Historical timezone, leap-day and ambiguous/nonexistent local-time coverage.
5. Package and transitive dependency licence audit.
6. A genuinely independent published ephemeris/reference dataset or qualified software review.
7. Only then select a replaceable production calculation adapter.
