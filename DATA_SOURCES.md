# Location data sources

## Sri Lanka city and postal-locality names and coordinates

The browser-only location catalogue in `locations.js` is derived from:

- Repository: https://github.com/yasithsfonseka/SriLankaCitiesDatabase
- Files: `cities.json` and `districts.json`
- Names: Sinhala, Tamil and English
- Fields used: locality name, district, postcode, latitude and longitude
- Licence supplied by the upstream repository: MIT (copyright notice: SKIDDOW, 2024)

The current upstream JSON contains 2,170 locality records. The upstream README describes the dataset as 2,154 cities; therefore this application calls them **city and postal localities**, not a complete list of every village or inhabited place in Sri Lanka.

The source dataset contains repeated coordinates for some different locality records. The application flags those entries and shows the coordinates used, rather than pretending that every record has a unique surveyed point. For those entries, two selected localities can legitimately produce the same location-based part of a chart until better coordinates are verified.

## MIT licence notice for the bundled dataset

Copyright (c) 2024 SKIDDOW

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
