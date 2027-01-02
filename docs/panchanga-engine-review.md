# Panchanga engine evaluation — Phase 5

Date checked: 2 January 2027.

## Candidate selected for initial integration

- Project: [grahan](https://github.com/svarbhanu/grahan)
- Package: `@grahan/vedic@1.0.1`
- Licence: MIT (upstream package metadata and LICENSE checked).
- API: `panchangAtSunrise({year, month, day, latitude, longitude, timezone})`.
- Outputs: sunrise-labelled Vara, Tithi, Nakshatra (with pada), Yoga, Karana, sunrise/sunset, Rahu Kalam, and ordered element spans with end instants.
- Browser support: upstream describes ESM browser bundles; project uses a pinned esm.sh import and keeps computation client-side.

## Alternatives reviewed

- `@tattvasphere/tattva-astro-core`: Apache-2.0 and broad Panchanga surface, but the README's "certified" and zero-deviation claims are upstream claims, not independently established by this project. It is not selected until its test fixtures, method conventions, and Sri Lankan references are independently checked.
- `@bidyashish/panchang`: Swiss Ephemeris-based. Its exact distribution/licensing and production obligations require further review; not selected.
- `panchangJS`: MPL-2.0 and older repository history; not selected for first integration.

## Sri Lanka-specific limitations

- The feature passes IANA `Asia/Colombo` and coordinates for 12 Sri Lankan cities.
- The engine's Panchanga conventions are generic Vedic conventions. A Sri Lankan almanac may differ by sunrise definition, ayanamsa, apparent/geocentric convention, rounding, or local tradition.
- The current website has one independent official Panchang cross-check in its benchmark history, not a full set of Sri Lankan city/date fixtures. That does not certify all five limbs, end times, or Rahu Kalam for production.
- Therefore the feature is labelled as an initial calculation service and explicitly discloses that Sri Lankan official-almanac validation is incomplete.

## Privacy and runtime

- Date and selected city are calculated in the browser. No project backend, account, database, or persistent storage is introduced.
- The browser requests the pinned JavaScript package from esm.sh. The CDN sees ordinary asset requests; calculation inputs are not sent as request parameters.
- A later hardening phase should vendor/bundle the audited dependency to reduce runtime CDN reliance, after verifying package tarball provenance and licence notices.
