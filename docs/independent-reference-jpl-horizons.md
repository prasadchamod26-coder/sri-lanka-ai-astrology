# Official astrology calculation references

## India Meteorological Department — Rashtriya Panchang

The India Meteorological Department's Positional Astronomy Centre publishes the annual Indian Astronomical Ephemeris and Rashtriya Panchang. The Panchang publishes daily tithi, nakshatra, yoga, karana, Moon rashi and astronomical data, plus Sun and planetary transits into nakshatras and nirayana rasis.

Official sources:
- IAE: https://packolkata.imd.gov.in/iae.php
- Rashtriya Panchang preface: https://packolkata.imd.gov.in/panchang/en/preface
- Panchang explanation: https://packolkata.imd.gov.in/panchang/en/explanation
- Daily Panchang: https://packolkata.imd.gov.in/panchang/en
- 2026–27 planetary nakshatra transit table: https://packolkata.imd.gov.in/panchang/en/transist_nakshatra

### Automated checks now in CI

1. **1 January 2027 daily Moon reference:** Chitra ends at 17:30 IST, Swati follows, and Moon is in Tula at the published sunrise. The candidate crossing was previously measured 36.094 seconds before the published time.
2. **Nine published planetary transitions:** Sun nakshatra 26→27 (31 March 2026) and 27→1 (14 April 2026); Jupiter 7→8 (18 June 2026), 8→9 (18/19 August 2026), 9→10 (31 October 2026), and 10→9 retrograde (24/25 January 2027); Saturn 26→27 (17 May 2026), 27→26 retrograde (9 October 2026), and 26→27 direct (8 February 2027). CI calculates the candidate transition; differences above 15 minutes are flagged for review, and differences above one hour fail the check. Latest CI result: 7 of 9 events are within 15 minutes. Two Jupiter transitions require convention review: 31 October 2026 is 18m54s early, and the 24/25 January 2027 retrograde transition is 36m13s late. The 15-minute review threshold is not a claim that the current candidate meets it for every event.
3. **Candidate boundary diagnostics:** 47 transitions (4 rashi, 8 nakshatra, 35 pada) in selected 2025 windows, bisected to 100 ms. These are candidate diagnostics, not official reference events.

The Panchang states that nakshatra ending times are geocentric and applicable at all places. Its event times are IST. Entries beyond 24:00 are interpreted on the following civil date.

### Ayanamsa and reuse

The official explanation describes an ayanamsa origin of 23°15′00″ at 0h on 21 March 1956 and variable ayanamsa use for nakshatra calculations. The software's Lahiri implementation and exact correction conventions must be documented before treating the results as full longitudes certification. The current checks compare published nakshatra transition times, not every planetary longitude.

The Rashtriya Panchang and IAE are government publications. The repository retains only a small number of factual transit values needed for validation and links to the official source; it does not mirror or redistribute their tables. Do not copy substantial tables or PDFs into the product without confirming reuse permission.

## NASA/JPL Horizons

Horizons provides a separate calculation-service output, but it is not an independent underlying ephemeris dataset from Swiss Ephemeris. Swiss Ephemeris 3's default compressed ephemeris is based on JPL DE441; the current Horizons manual says its planetary calculations use DE440/441. Horizons remains useful for checking time conversion and coordinate-frame transformations, but agreement does not independently validate the shared JPL dynamical solution.

- Horizons API: https://ssd-api.jpl.nasa.gov/doc/horizons.html
- Horizons manual: https://ssd.jpl.nasa.gov/horizons/manual.html
- Swiss Ephemeris 3: https://www.astro.com/swisseph/swisseph3.pdf

## Production status

No production calculation engine is approved yet. The JavaScript candidates use permissive ISC/MIT licences, but numerical acceptance still requires broader validation of planetary longitudes, ascendant, house cusps, divisional charts, dashas and Panchanga conventions. Swiss Ephemeris remains an isolated CI reference under its AGPL-3.0-or-later / Professional License dual licence and is not included in the public site.

See `docs/third-party-licenses.md` for the dependency licence inventory and `benchmarks/README.md` for the CI workflow.
