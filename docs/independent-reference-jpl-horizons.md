# NASA/JPL Horizons: independent calculation-path cross-check

## Scope and important limitation

NASA/JPL Horizons can provide a separate astronomy calculation-service output for geocentric planetary positions. It is useful for checking time handling, coordinate transformations, apparent-position conventions and the correctness of our API parsing.

**It is not an independent underlying ephemeris dataset from Swiss Ephemeris.** Swiss Ephemeris 3 documents that its default compressed planetary ephemeris is based on JPL DE441. The current JPL Horizons manual states that its planetary calculations use DE440/441, with DE441 as the long-term solution. Therefore, agreement between the two is not independent evidence that the underlying planetary observations or dynamical solution are correct.

This cross-check must be described as an independent calculation path using overlapping JPL ephemeris data, not as a second independent astronomical source.

## Candidate query configuration

- API documentation: https://ssd-api.jpl.nasa.gov/doc/horizons.html
- Observer table: `EPHEM_TYPE='OBSERVER'`
- Geocenter: `CENTER='500@399'`
- Quantity 31: observer ecliptic longitude and latitude
- Targets: Sun 10, Moon 301, Mercury 199, Venus 299, Mars 499, Jupiter 599, Saturn 699
- Use explicit UTC/UT Julian dates for each synthetic input, decimal-degree output and extra precision.

## Required frame reconciliation

Horizons quantity 31 reports apparent ecliptic coordinates in its documented reference frame. Do not compare its tropical longitude directly to a Lahiri sidereal longitude. Before enabling automated comparison:

1. Preserve raw Horizons tropical longitude and latitude.
2. Confirm the exact Horizons reference plane, equinox, precession/nutation model, light-time, aberration and time-scale settings.
3. Compare tropical apparent coordinates first, matching the Horizons true-of-date IAU 1976/1980 frame where possible.
4. Record the documented residual introduced by differing precession/nutation models if the Swiss compressed ephemeris cannot reproduce the exact Horizons mode.
5. Only then derive and compare Lahiri sidereal coordinates, keeping the ayanamsa definition explicit.

The Swiss Ephemeris manual describes this comparison methodology and documents the frame differences between its modern IAU models and Horizons' IAU 1976/1980 apparent-of-date frame.

## What is still needed for genuine independent validation

A genuinely independent published ephemeris/reference set is still required. Candidate sources include a separately published Astronomical Almanac or Indian Astronomical Ephemeris reference table with documented time scale, coordinate frame and Lahiri convention. A source should not be accepted merely because it is another website or software package if it reuses the same DE441 data.

## Boundary events

`boundary-events.mjs` locates candidate rashi, nakshatra and pada transitions by hourly scan and bisection. It checks that the categorical value changes across the transition and that the candidate longitude is within 0.01 degrees of the expected boundary. The event times still require verification against an external reference before production acceptance.

## Sources

- Swiss Ephemeris 3 documentation: https://www.astro.com/swisseph/swisseph3.pdf — sections 2.1.1–2.1.3 and Appendix 8.3.
- JPL Horizons manual: https://ssd.jpl.nasa.gov/horizons/manual.html — reference frames and long-term ephemerides.
- JPL DE440/DE441 announcement: https://ssd.jpl.nasa.gov/announcements/an20210412a.html
