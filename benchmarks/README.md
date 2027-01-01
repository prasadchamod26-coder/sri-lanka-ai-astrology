# Phase 3 — calculation benchmark harness

This folder captures deterministic outputs from two installable JavaScript candidates without selecting either as production-ready.

## Run

```sh
cd benchmarks
npm install
npm test
npm run benchmark
```

The runner writes `results/latest.json` (ignored local output). It records UTC instants derived from each vector's local wall-clock using the IANA `Asia/Colombo` zone, coordinates, candidate outputs and API field availability.

## Candidate scope

- `@prisri/jyotish@1.1.15`: full Vedic chart API; ISC package metadata; depends on Astronomy Engine.
- `vedic-ephemeris` (MIT; pinned to source commit `e7db9a8`): lightweight Meeus/Lahiri planetary-position implementation. The pinned `index.mjs` exports `getSkySnapshot`, but does **not** export the README-documented `getAscendant`; ascendant comparison is therefore deliberately disabled. The upstream README also reports materially lower precision for outer planets and nodes than high-precision ephemerides.
- Swiss Ephemeris: **not installed or bundled**. It remains a reference candidate pending AGPL/professional-licence review. Add only independently verified reference outputs after permission and reproducibility checks.

## Important limits

- `vectors.json` contains inputs, not fabricated expected planetary positions.
- The runner's output is a capture/diagnostic report, not an accuracy score. Agreement between two implementations is not proof of correctness.
- The Prisri adapter records raw field keys and known longitude fields; if a version changes its output shape, the report exposes that instead of guessing.
- Whole-sign house / Lahiri are requested from Prisri; the lightweight package is Lahiri-only and its documented ascendant/planet outputs are recorded separately. Do not compare house placements until conventions are normalized.
- A qualified reviewer must create reference vectors using an independently verified Swiss Ephemeris/JHora setup and document ephemeris files, settings, versions, time scale, node convention and tolerances.
- No birth details are sent to a server. All vectors are synthetic public city/time test inputs.

## Time-zone coverage

The helper resolves local wall-clock input using the runtime's IANA time-zone database and rejects nonexistent or ambiguous local times. Tests include Sri Lanka's historical UTC+06:00 period and the 2006 return to UTC+05:30. It does not hard-code today's offset.

## Acceptance gates before engine selection

1. CI tests pass on a supported Node LTS version.
2. Every vector has independently verified reference outputs.
3. Planetary longitudes, ascendant, nakshatra/pada, node convention and house system meet documented tolerances.
4. Boundary, leap-day, historical timezone and missing/ambiguous-time behavior is verified.
5. Exact source commits, package tarballs, transitive dependency licences and commercial-use implications are reviewed.
6. Only after these gates, select an engine and implement a replaceable adapter.

Astrology interpretations remain cultural/traditional content, not scientifically validated predictions.
