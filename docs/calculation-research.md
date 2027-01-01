# Calculation engine research — Phase 2 evaluation

**Status: evaluation only. No engine has been selected or integrated.**  
The production choice must follow reference-vector tests, review of the exact dependency tree, and a licensing decision.

## Requirements for Lanka Astrology

- Sri Lankan users and birth locations first; accept latitude, longitude, local civil date/time, and an IANA time-zone identifier.
- Sidereal zodiac with an explicitly selected ayanamsa (initial candidate: Lahiri); do not silently mix tropical and sidereal positions.
- Document the chosen node convention (mean or true Rahu/Ketu), house system, sunrise/refraction convention, and calendar rules.
- Provide planetary longitudes, ascendant, houses, nakshatra/pada and the inputs/settings used to derive them.
- Keep the calculation engine behind a replaceable adapter. UI, language strings and interpretation text must not depend on a specific engine.
- Store no birth details in the Phase 1 prototype. Any future server calculation requires an explicit privacy/security design and consent.

## Candidate comparison

| Candidate | Stack / scope | Licence signal | Fit and risks |
|---|---|---|---|
| [@prisri/jyotish](https://github.com/prisriorg/jyotish) | TypeScript/JavaScript; Vedic charts, multiple ayanamsas, divisional charts, dasha and panchanga; depends on astronomy-engine | ISC in repository package metadata | Strongest first JS candidate to test for feature coverage and permissive licensing. Its extensive feature claims are not proof of correctness; audit source, test coverage, date/time handling and reference outputs. |
| [vedic-ephemeris](https://github.com/heirmez/vedic-ephemeris) | Small JavaScript library; Lahiri sidereal positions, ascendant and nakshatra | MIT | Useful lightweight planetary-position comparison/baseline. Source inspection at commit `e7db9a8` found that the README-documented `getAscendant` export is absent from `index.mjs`; do not rely on its ascendant feature until corrected upstream. Its README states lower precision for outer planets and nodes than Swiss Ephemeris; insufficient as the sole full birth-chart engine without additional work. |
| [Swiss Ephemeris](https://github.com/aloistr/swisseph) / [swisseph-js](https://github.com/swisseph-js/swisseph) | Mature ephemeris; JS wrapper offers browser and Node packages | AGPL-3.0 or separate professional licence | Precision/reference candidate. AGPL obligations may be incompatible with a closed-source commercial service. Obtain and review the professional licence before any proprietary deployment; do not bundle yet. |
| [vedic-calc](https://github.com/atolat/vedic-calc) | Python Vedic calculation package built on pyswisseph; charts, vargas, dashas and panchanga | AGPL-3.0-or-later | Useful feature/reference implementation, but Python service and AGPL obligations need architectural and legal review. |
| [Astronomy Engine](https://github.com/cosinekitty/astronomy) | General astronomy calculations, not a complete Jyotish rules engine | MIT | Good low-level astronomy/reference option. Sidereal conversion, ayanamsa, nakshatra, houses and Jyotish rules would need a separately tested layer. |
| [Alfonsina](https://github.com/marcmarine/alfonsina) | TypeScript chart library with swappable ephemeris engines | MIT | Not selected for Vedic charts: its documented conventions specify the tropical zodiac. Could be reconsidered only if it adds and verifies the required sidereal conventions. |

### Preliminary direction

Run a controlled comparison of **@prisri/jyotish**, **vedic-ephemeris**, and **Swiss Ephemeris** (or a legally compatible wrapper) against independent reference data. Astronomy Engine can serve as a lower-level cross-check, not as a ready-made Vedic engine.

Do not select a library based on stars, marketing claims, or a single example output. Record exact package versions, source commit, licence files and transitive dependencies before adoption.

## Sri Lanka time-zone requirement

Use the IANA zone **Asia/Colombo**, not a hard-coded UTC+05:30 offset for every historical birth. Sri Lanka's civil-time history includes changes; for example, the IANA-derived transition record shows UTC+06:00 applying from 1996 until 15 April 2006. Therefore a 1997 birth must be interpreted using the historical +06:00 offset, not today's +05:30. Validate the full historical range with the IANA Time Zone Database.

References:
- [IANA time-zone database](https://www.iana.org/time-zones)
- [Asia/Colombo transition history](https://timezones.calengoo.de/timezone/asia/colombo/)
- [Swiss Ephemeris licensing information](https://www.astro.com/swisseph/swephinfo_g.htm)
- [Swiss Ephemeris professional licence information](https://www.astro.com/swisseph/secont_e_2609.pdf)

## Required validation before selection

1. Create a documented test set covering Sri Lankan locations, equator/latitude boundaries, leap days, historical timezone transitions and dates near midnight.
2. Compare Sun, Moon and planetary longitudes, ascendant, house cusps, ayanamsa, Rahu/Ketu, nakshatra and pada against trusted reference calculations.
3. Test both exact birth times and deliberately uncertain/missing times; never invent a birth time.
4. Verify timezone conversion with Asia/Colombo historical rules, including the 1996–2006 period.
5. Record numerical tolerances and explain any disagreement between sources.
6. Confirm licence compatibility for the intended commercial model and all transitive dependencies with qualified legal review.
7. Only then select an engine and integrate it behind a versioned adapter.

## Decision

**No production engine approved yet.** The next engineering task is a reproducible benchmark/test-vector harness. Keep the current static Phase 1 site unchanged until that evidence and licence review are complete.


### Phase 3 source verification update

The `heirmez/vedic-ephemeris` repository's `package.json` declares version `1.0.0`, but that package is not published under that name on the npm registry. The benchmark pins the public GitHub source commit `e7db9a8f4954975843a08f4572a94dd40e4998ec` instead. Inspection of that exact `index.mjs` also found no exported `getAscendant`, despite the README example; the benchmark therefore compares its planetary longitudes only and marks its ascendant as unsupported. This source/documentation mismatch is a candidate risk, not an assumed capability.


### Phase 3 benchmark observations (2027-01-01)

The automated run completed successfully on Node 22 using seven synthetic Sri Lankan date/location vectors. Five timezone unit tests passed, including the 2006 repeated half-hour wall-clock interval; the runner also generated a JSON artifact.

The two candidate implementations produced these maximum pairwise longitude differences across the seven vectors (degrees):

| Body | Minimum difference | Maximum difference |
|---|---:|---:|
| Sun | 0.008 | 0.011 |
| Moon | 0.004 | 0.080 |
| Mercury | 12.482 | 49.078 |
| Venus | 9.031 | 92.961 |
| Mars | 1.852 | 21.766 |
| Jupiter | 1.848 | 6.307 |
| Saturn | 3.586 | 6.180 |
| Rahu | 0.007 | 0.007 |
| Ketu | 0.007 | 0.007 |

These are **inter-implementation differences, not measured errors**. Agreement on Sun, Moon or nodes does not prove either engine is correct, and the large Mercury/Venus/Mars differences do not by themselves identify which candidate is wrong. Independent reference vectors are still required before an engine can be selected. The lightweight candidate currently provides no verified ascendant export, so ascendant comparison is unavailable.

Benchmark workflow run: [Astrology calculation benchmark #15](https://github.com/prasadchamod26-coder/sri-lanka-ai-astrology/actions/runs/53180479435). Its generated report artifact is retained by GitHub Actions for 14 days.


### Phase 3 independent reference comparison implementation (2027-01-02)

The benchmark workflow adds a separate Python reference step using the official Astrodienst-maintained `pyswisseph3==3.2.1` binding to Swiss Ephemeris 3. It records Lahiri sidereal geocentric longitudes for Sun, Moon, Mercury, Venus, Mars, Jupiter, Saturn, mean node and true node, plus the sidereal ascendant, for each of the seven synthetic vectors. The report records the library version, settings and angular differences against the Prisri candidate.

The reference dependency is confined to CI benchmark tooling. It is dual-licensed under AGPL-3.0-or-later or the Swiss Ephemeris Professional License; it is not bundled into the public website and is not approved for commercial production use. A licensing decision remains mandatory before any production adoption.

The Swiss reference is an independent comparison baseline, not an infallible oracle. Differences must be interpreted only after confirming UTC instant, coordinates, coordinate frame, Lahiri mode, node convention and calculation flags. A second independently prepared reference set or qualified software review is still required. No production engine is selected by this change.

Official references: [pyswisseph3 documentation](https://www.astro.com/swisseph/doc/pyswisseph3.htm), [Swiss Ephemeris 3 licensing](https://www.astro.com/swisseph/sweph_e.htm), [Swiss Ephemeris 3 programmer interface](https://www.astro.com/swisseph/swephprg3.htm).
