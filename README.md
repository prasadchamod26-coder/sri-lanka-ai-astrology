# Sri Lanka AI Astrology

A mobile-first multilingual prototype for Sri Lankan users. Sinhala is the default; Tamil and English are available.

## Phase 1
- Static frontend only: no backend, account, database, AI API, payments, or real astrology calculations.
- Birth details are validated locally and are not stored or submitted.
- Unintegrated services are marked Coming soon.
- Astrology is presented as traditional belief and cultural interpretation, not scientifically established prediction.

Open `index.html` locally. GitHub Pages is prototype hosting only, not a commercial production platform.

Before choosing a calculation engine, compare candidates and licenses in `docs/`. No project-wide license is declared yet.


## Phase 4 — client-side birth chart preview

- Adds a first interactive birth-chart calculation using the pinned `@prisri/jyotish@1.1.15` package, loaded from esm.sh in the browser.
- Uses Sri Lankan city coordinates and converts local birth date/time with the IANA `Asia/Colombo` time zone rather than assuming a fixed UTC offset.
- Calculates Lahiri sidereal positions and whole-sign houses for the ascendant and nine traditional grahas.
- Results are rendered in the browser. Birth name/date/time/city are not submitted to a project server, stored in local storage, or sent as calculation parameters to the package CDN. The CDN receives ordinary package requests from the browser; the package version is pinned.
- The calculation requires an internet connection to load the package. Self-hosting/bundling the audited dependency is a follow-up hardening task.
- This is an initial calculation feature, not final production certification. The benchmark report documents selected numerical regression coverage and known convention limitations. Astrology remains a traditional belief system, not a scientifically validated prediction method.


## Phase 5 — Sri Lanka daily Panchanga (initial integration)

- Adds a date- and city-based daily Panchanga view for the 12 supported Sri Lankan locations.
- Uses `@grahan/vedic@1.0.1` (`MIT`) and `panchangAtSunrise()` for sunrise-labelled Vedic day spans, including Tithi, Nakshatra, Yoga, Karana, Vara, sunrise, sunset, and Rahu Kalam.
- Uses `Asia/Colombo` for local civil dates and display times. Calculations run in the browser; birth details are not involved in this feature.
- The selected engine is an initial candidate, not a Sri Lanka-specific accuracy certification. Panchanga traditions and local publication conventions can differ. Do not treat auspicious/inauspicious labels as scientific advice.
- Third-party source: https://github.com/svarbhanu/grahan (MIT). The MIT copyright and permission notice must be retained in redistributed copies.


## Sri Lanka birth-place coverage

- The birth-chart and daily Panchanga selectors use one shared, searchable Sinhala/Tamil/English catalogue of 2,170 city and postal-locality records, with district names, postcodes and coordinates.
- Birth charts and Panchanga calculations use the selected locality's latitude and longitude; the chart screen and PDF show the coordinates used.
- Some upstream locality records share coordinates. Those are identified in the interface because the location-based chart result may match for those records. See [DATA_SOURCES.md](DATA_SOURCES.md) for source attribution and limitations.
