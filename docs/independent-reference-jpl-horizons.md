# Independent reference research: official Indian ephemerides and JPL

## Preferred independent published reference

The India Meteorological Department's Positional Astronomy Centre publishes the **Indian Astronomical Ephemeris (IAE)** annually. Its official description says it contains positions of the Sun, Moon and planets in different astronomical coordinate systems, with the standard reference system at J2000.5 and ephemeris argument in terrestrial time.

The same centre publishes the **Rashtriya Panchang**, which includes tithi, nakshatra, yoga, karana, nirayana longitudes and planetary/rashi/nakshatra transit information. Its official explanation says nakshatra end times are geocentric and apply to all locations, with times given in IST. It documents an ayanamsa origin of 23°15′00″ at 0h on 21 March 1956 and describes variable ayanamsa use for nakshatra calculations.

Sources:
- IAE: https://packolkata.imd.gov.in/iae.php
- Rashtriya Panchang preface: https://packolkata.imd.gov.in/panchang/en/preface
- Rashtriya Panchang explanation: https://packolkata.imd.gov.in/panchang/en/explanation
- Current daily Panchang reference: https://packolkata.imd.gov.in/panchang/en

## Implemented single-day cross-check

`official-panchang-reference.mjs` checks the official daily data for 1 January 2027:
- Chitra nakshatra ends at 17:30 IST.
- Swati follows Chitra.
- Moon is in Tula at the published sunrise time (06:42 IST).
- The candidate calculates the Chitra-to-Swati crossing and compares it to the published end time with a two-minute tolerance.

The Panchang explicitly says these nakshatra ending times are geocentric and applicable to all places. The check uses the official central station coordinates only for reproducibility; geocentric planetary longitude and nakshatra are not local-horizon quantities.

This is one official reference point. It is not enough to certify the entire engine. The official Panchang's ayanamsa definition must be reconciled with the exact Lahiri variant selected in the software before expanding to a large benchmark set. Its published documents are copyrighted by the Government of India; obtain permission or confirm reuse terms before copying substantial tables into the repository or product.

## NASA/JPL Horizons: calculation-path check only

Horizons provides a separate calculation-service output, but not an independent underlying ephemeris dataset from Swiss Ephemeris. Swiss Ephemeris 3's default compressed ephemeris is based on JPL DE441; the current Horizons manual says its planetary calculations use DE440/441. Horizons is still useful for checking time conversion and coordinate-frame transformations, but agreement does not independently validate the shared JPL dynamical solution.

- Horizons API: https://ssd-api.jpl.nasa.gov/doc/horizons.html
- Horizons manual: https://ssd.jpl.nasa.gov/horizons/manual.html
- Swiss Ephemeris 3: https://www.astro.com/swisseph/swisseph3.pdf

## Remaining independent validation

1. Obtain permission/reuse terms for official IAE/Rashtriya Panchang tables.
2. Select multiple published dates across 1900–2026 and capture exact Sun/Moon/planet longitudes or nakshatra ending times.
3. Reconcile IAE reference epoch, terrestrial time, ayanamsa variant, nutation and coordinate frame.
4. Compare rashi, nakshatra/pada and selected longitudes with the JS candidates.
5. Independently verify ascendant/houses using a source that publishes location-dependent chart geometry.
6. Keep all external reference data in test-only fixtures; never expose user birth data to the reference service.
