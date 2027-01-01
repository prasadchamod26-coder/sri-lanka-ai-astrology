# NASA/JPL Horizons as a second ephemeris reference

## Scope

NASA/JPL Horizons can provide an independent astronomy cross-check for geocentric planetary positions. It is not an astrology engine and does not validate chart interpretation, houses, dashas or divisional charts.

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
3. Define the Lahiri ayanamsa conversion and epoch explicitly.
4. Verify selected dates against the Swiss Ephemeris documentation's Horizons comparison methodology.
5. Add tolerance-based tests only after frame parity is demonstrated.

The existing Swiss Ephemeris CI report remains the current independent baseline. This document is a research plan, not a claim that JPL parity is already established.

## Boundary events

`boundary-events.mjs` locates candidate rashi, nakshatra and pada transitions by hourly scan and bisection. It checks that the categorical value changes across the transition and that the candidate longitude is within 0.01 degrees of the expected boundary. The event times still require independent verification before production acceptance.
