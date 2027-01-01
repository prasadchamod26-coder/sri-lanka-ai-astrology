# Phase 3 — astrology calculation benchmark

The harness captures two JavaScript candidates, compares them with an isolated Swiss Ephemeris reference, and locates candidate rashi/nakshatra/pada transitions. No production engine is approved.

## Run

```sh
npm install
npm install
npm test
npm run license:audit
npm run benchmark
node boundary-events.mjs
node --test boundary-events.test.mjs
node official-panchang-reference.mjs
node official-planetary-transits.mjs
python -m pip install -r requirements-reference.txt
python swiss_reference.py
python official-planetary-transits-swiss.py
python -m unittest test_swiss_reference.py
```

There are 43 synthetic Sri Lankan inputs spanning 1900–2026 and 12 city coordinates. The boundary harness scans selected 2025 Sun and Moon windows and bisects detected 30° rashi, 13°20′ nakshatra and 3°20′ pada transitions to 100 ms, then checks classification on either side.

## Reference conventions

- Swiss Ephemeris 3, Lahiri sidereal, geocentric ecliptic longitude.
- Mean and true lunar nodes are distinct; mean Ketu = mean Rahu + 180°.
- Swiss Ephemeris is CI-only and dual-licensed AGPL-3.0-or-later or Professional License; commercial use requires legal review.
- The official India Meteorological Department Rashtriya Panchang is used for a first published cross-check of the Moon's nakshatra boundary on 1 January 2027. It publishes Chitra ending at 17:30 IST and the Moon in Tula at sunrise. The source says these nakshatra times are geocentric and apply to all locations. This is one reference date, not a full certification. See `results/official-panchang-reference.json` and `docs/independent-reference-jpl-horizons.md`.
- NASA/JPL Horizons is an independent calculation-service cross-check, not an independent underlying ephemeris dataset: Swiss Ephemeris uses compressed JPL DE441 and Horizons uses DE440/441.
- The nine IMD planetary nakshatra transit events are now independently re-timed with Swiss Ephemeris in `official-planetary-transits-swiss.py`. This diagnostic compares the JS candidate, Swiss Ephemeris and published IMD event separately. It is intentionally diagnostic: it does not change acceptance thresholds or assume that Swiss and IMD use identical numerical conventions.

## Limitations

- Synthetic inputs are not authoritative expected charts.
- Candidate-driven boundary events are diagnostics, not independent certification.
- The official Panchang check currently covers one published Moon nakshatra boundary only; it does not validate all planets, ascendant, houses or divisional charts.
- No user birth details are sent to a server.
- No production code or public website uses the Swiss reference.
- This work does not validate astrology as a scientific predictive method.

## Production acceptance gates

1. Stable CI and reproducible reference outputs.
2. Independent planetary and ascendant comparisons within documented tolerances.
3. Multiple independently verified rashi/nakshatra/pada transition times.
4. Historical timezone, leap-day and ambiguous/nonexistent local-time coverage.
5. Package and transitive dependency licence audit.
6. Broader official IAE/Rashtriya Panchang benchmark set with exact ayanamsa, time-scale and coordinate conventions documented.
7. Only then select a replaceable production calculation adapter.

## Licence decisions

The calculation candidates currently have permissive ISC/MIT licences suitable for commercial use when notices are preserved. Swiss Ephemeris remains a CI-only reference under its AGPL/commercial dual licence. The official Panchang is a government publication; only small factual event values are retained in tests, not copied tables. Full inventory: `docs/third-party-licenses.md`.
