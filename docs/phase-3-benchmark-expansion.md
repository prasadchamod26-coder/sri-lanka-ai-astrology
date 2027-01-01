# Phase 3 benchmark expansion — 2027-01-02

## Scope added

The synthetic input matrix has been expanded to cover 1900–2026, 12 Sri Lankan city coordinates, leap dates, midnight-adjacent times, the historical Asia/Colombo offset regime and the April 2006 transition. Seasonal and candidate sign/nakshatra boundary windows are sampling points only; no exact transition time is asserted without a dedicated root-finding test.

The Swiss reference report now records explicit per-candidate shortest-arc differences for both `@prisri/jyotish` and `vedic-ephemeris` across the seven classical planets, mean Rahu, mean Ketu and true Rahu. Mean Ketu is normalized as mean Rahu + 180 degrees. The lightweight candidate's ascendant remains unsupported and is not represented as a comparison.

## What this does not establish

- These synthetic cases are not real users' birth details or authoritative expected chart outputs.
- A Swiss Ephemeris comparison is a numerical baseline under the chosen flags and conventions, not a proof of astrology's predictive validity.
- This does not certify nakshatra/pada, divisional charts, dashas, panchanga or house cusps.
- No production engine is approved. Swiss Ephemeris remains isolated in CI pending a licence decision; no production site code or user data flow is changed.

## Next acceptance work

Review null candidate fields and coordinate/time conventions; add exact transition root-finding tests for sign/nakshatra boundaries; independently verify selected cases against a second reference dataset; audit package and transitive licences; then consider a replaceable production adapter.
