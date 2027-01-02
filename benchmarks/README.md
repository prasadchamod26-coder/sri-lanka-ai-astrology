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
python boundary_reference.py
python -m unittest test_boundary_reference.py
python official-planetary-transits-swiss.py
python -m unittest test_swiss_reference.py
```

There are 43 synthetic Sri Lankan inputs spanning 1900–2026 and 12 city coordinates. The boundary harness scans selected 2025 Sun and Moon windows and three 24-hour ascendant windows (Colombo, Hambantota and Jaffna; five-minute sampling). Detected 30° rashi, 13°20′ nakshatra and 3°20′ pada transitions are bisected to 100 ms and sampled one second either side. `boundary_reference.py` independently checks the before/after classifications against Swiss Ephemeris 3 at 60 seconds either side of each candidate crossing. This is a transition-regression gate, not a full chart certification.

## Reference conventions

- Swiss Ephemeris 3, Lahiri sidereal, geocentric ecliptic longitude.
- Mean and true lunar nodes are distinct; mean Ketu = mean Rahu + 180°.
- Swiss Ephemeris is CI-only and dual-licensed AGPL-3.0-or-later or Professional License; commercial use requires legal review.
- The official India Meteorological Department Rashtriya Panchang is used for a first published cross-check of the Moon's nakshatra boundary on 1 January 2027. It publishes Chitra ending at 17:30 IST and the Moon in Tula at sunrise. The source says these nakshatra times are geocentric and apply to all locations. This is one reference date, not a full certification. See `results/official-panchang-reference.json` and `docs/independent-reference-jpl-horizons.md`.
- NASA/JPL Horizons is an independent calculation-service cross-check, not an independent underlying ephemeris dataset: Swiss Ephemeris uses compressed JPL DE441 and Horizons uses DE440/441.
- The nine IMD planetary nakshatra transit events are independently re-timed with Swiss Ephemeris in `official-planetary-transits-swiss.py`. Compare **angular longitude residuals first**, not crossing-time offsets alone: near a planetary station, a small angular difference can translate into a large apparent time difference. The report now records the candidate-vs-Swiss sidereal residual in arcseconds, Swiss angular speed, and the time-equivalent of that angular residual at the measured speed. The diagnostic review threshold is 30 arcseconds; event-time offsets remain visible as a separate diagnostic. It does not assume Swiss and IMD use identical numerical conventions.

## Sri Lanka chart accuracy gates

The 43 deterministic Sri Lankan local-birth-time vectors are compared against Swiss Ephemeris 3 using Lahiri sidereal coordinates. CI now enforces:
- Maximum angular difference of 0.01° (36 arcseconds) for each available candidate planet and the ascendant.
- Exact agreement of derived rashi, nakshatra and pada classifications.
- Exact agreement of derived whole-sign house numbers, using the ascendant sign and each planet's sign.
- Complete coverage of 43 vectors and 430 compared positions (ascendant plus seven classical planets and mean Rahu/Ketu).

These are numerical regression gates for the selected reference conventions, not a guarantee of accuracy for every date, coordinate, ayanamsa variant or chart system. True node output is not currently exposed by the candidate chart and is not counted as a candidate pass. The whole-sign house check validates sign-based house assignment, not every possible bhava/chalit convention.

## Limitations

- Synthetic inputs are not authoritative expected charts.
- Candidate-driven boundary events are diagnostics, not independent certification.
- The official Panchang check currently covers one published Moon nakshatra boundary only; it does not validate all planets, ascendant, houses or divisional charts.
- No user birth details are sent to a server.
- No production code or public website uses the Swiss reference.
- This work does not validate astrology as a scientific predictive method.

## Production acceptance gates

1. Stable CI and reproducible reference outputs.
2. Expanded independent planetary and ascendant comparisons within documented tolerances, including the 43-vector Sri Lanka chart gate.
3. Multiple independently verified rashi/nakshatra/pada transition times.
4. Historical timezone, leap-day and ambiguous/nonexistent local-time coverage.
5. Package and transitive dependency licence audit.
6. Broader official IAE/Rashtriya Panchang benchmark set with exact ayanamsa, time-scale and coordinate conventions documented.
7. Only then select a replaceable production calculation adapter.

## Licence decisions

The calculation candidates currently have permissive ISC/MIT licences suitable for commercial use when notices are preserved. Swiss Ephemeris remains a CI-only reference under its AGPL/commercial dual licence. The official Panchang is a government publication; only small factual event values are retained in tests, not copied tables. Full inventory: `docs/third-party-licenses.md`.


## Transit discrepancy investigation (2027-01-02)

The first nine-event diagnostic found crossing-time offsets of several minutes for some Jupiter and Saturn events. Those offsets alone overstated the apparent position error because the planets were moving slowly around parts of the tested windows. At the published event instants, the existing run measured candidate-vs-Swiss sidereal longitude differences of approximately 2–11 arcseconds across the nine events, while Swiss-vs-IMD event-time differences remained within about 73 seconds. The updated diagnostic therefore separates angular accuracy from event-time sensitivity and flags angular residuals above 30 arcseconds for investigation.

This is a benchmark-methodology correction, **not a claim that the production calculation engine has been corrected or certified**. The JS candidate still uses its own approximate Lahiri ayanamsa model and Astronomy Engine positions; broader reference coverage and exact model-convention review remain required before production approval.
