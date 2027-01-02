# Third-party licence audit

Checked 2 January 2027 against the package metadata and upstream licence files.

## JavaScript calculation candidates

| Component | Version / pin | Licence | Use and conditions |
|---|---|---|---|
| `@prisri/jyotish` | 1.1.15 | ISC | Permissive; commercial use and modification allowed; retain copyright and licence notice. |
| `astronomy-engine` | 2.1.19 (transitive dependency of `@prisri/jyotish`) | MIT | Permissive; commercial use and modification allowed; retain copyright and licence notice. |
| `vedic-ephemeris` | Git commit `e7db9a8f4954975843a08f4572a94dd40e4998ec` | MIT | Permissive; commercial use and modification allowed; retain copyright and licence notice. |
| `@grahan/vedic` | 1.0.1 | MIT | Used for initial daily Panchanga integration; retain upstream copyright and licence notice. |

Upstream sources:
- https://www.npmjs.com/package/@prisri/jyotish
- https://github.com/prisriorg/jyotish/blob/main/package.json
- https://www.npmjs.com/package/astronomy-engine
- https://github.com/heirmez/vedic-ephemeris
- https://github.com/svarbhanu/grahan/blob/main/packages/vedic/package.json
- https://github.com/svarbhanu/grahan/blob/main/LICENSE

## Isolated Python reference

| Component | Version | Licence | Decision |
|---|---|---|---|
| `pyswisseph3` / Swiss Ephemeris 3 | 3.2.1 | AGPL-3.0-or-later OR Swiss Ephemeris Professional License | Benchmark-only CI dependency. Not bundled into the website or production application. Do not ship, link, or use it in a commercial service unless the project deliberately accepts AGPL obligations or obtains the Professional License. |

Upstream: https://www.astro.com/swisseph/doc/pyswisseph3.htm

## Official reference data

The India Meteorological Department's Rashtriya Panchang and Indian Astronomical Ephemeris are government publications. This repository retains only a small set of factual transit times needed for validation and links to the source; it does not mirror or redistribute the publication tables. Do not copy substantial tables, PDFs, or page content into the product without confirming reuse permission.

Sources:
- https://packolkata.imd.gov.in/panchang/en/preface
- https://packolkata.imd.gov.in/panchang/en/explanation
- https://packolkata.imd.gov.in/panchang/en/transist_nakshatra

## Project decision

- The JavaScript candidate dependencies listed above have permissive licences compatible with commercial use, subject to preserving required notices.
- Swiss Ephemeris remains isolated from production; no commercial licence has been purchased and no AGPL-based production distribution is authorised by this audit.
- No licence is declared for this repository's own source code. That is a separate owner decision; do not assume the third-party licences automatically license this project.
- This is a scoped dependency audit for the calculation benchmark, not a legal opinion or a substitute for checking the exact package tarballs and all future dependency updates. The CI audit scans the installed JavaScript dependency tree and fails on missing or non-approved licence expressions.


## @grahan/vedic notice

The Panchanga module uses `@grahan/vedic@1.0.1`, Copyright (c) 2026 Svarbhanu Neel, under the MIT License. The complete MIT permission and warranty-disclaimer text is available in the upstream [LICENSE](https://github.com/svarbhanu/grahan/blob/main/LICENSE) and must accompany any redistribution of the library or substantial portions.
