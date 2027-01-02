const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

(async () => {
  const locationSource = fs.readFileSync(path.join(__dirname, "..", "locations.js"), "utf8");
  const locationsStart = locationSource.indexOf("export const locations=") + "export const locations=".length;
  const locations = JSON.parse(locationSource.slice(locationsStart, locationSource.lastIndexOf(";")));
  assert.equal(locations.length, 2173, "the bundled gazetteer should contain all source city/locality records");
  assert.equal(new Set(locations.map(x => x.id)).size, locations.length, "location IDs must be unique");
  assert.ok(locations.every(x => x.n.every(Boolean) && x.d.every(Boolean)), "every location must have Sinhala, Tamil and English names and a district");
  assert.ok(locations.every(x => Number.isFinite(x.lat) && Number.isFinite(x.lon) && x.lat >= 5.8 && x.lat <= 10 && x.lon >= 79.4 && x.lon <= 82.1), "all coordinates must fall within Sri Lanka");
  assert.ok(locations.some(x => x.shared), "locations with reused source coordinates must be identified");

  const city = name => {
    const found = locations.find(x => x.n[2] === name);
    assert.ok(found, `missing test locality: ${name}`);
    return found;
  };
  const colombo = city("Colombo");
  assert.ok(locations.some(x => x.n[2] === "Tangalle"));
  assert.ok(locations.some(x => x.n[2] === "Okewela"));
  const jaffna = city("Jaffna");
  const galle = city("Galle");
  const beli = city("Beliatta");
  const trincomalee = city("Trincomalee");
  const comparisonCities = [colombo, jaffna, galle, beli, trincomalee];
  assert.ok(comparisonCities.every(x => !x.shared), "major-city regression fixtures must use locality-specific coordinates");
  assert.equal(new Set(comparisonCities.map(x => `${x.lat},${x.lon}`)).size, comparisonCities.length, "major-city coordinates must be distinct");
  assert.notEqual(colombo.lat + "," + colombo.lon, jaffna.lat + "," + jaffna.lon);

  const { getKundli, Observer } = require("@prisri/jyotish");
  const instant = new Date("1997-06-06T04:50:00.000Z");
  const chartAt = c => getKundli(instant, new Observer(c.lat, c.lon, 0), {
    ayanamsa: "lahiri",
    houseSystem: "whole_sign"
  });
  const colomboChart = chartAt(colombo);
  const jaffnaChart = chartAt(jaffna);
  const galleChart = chartAt(galle);
  const beliChart = chartAt(beli);
  const angularDifference = Math.abs(colomboChart.ascendant.longitude - jaffnaChart.ascendant.longitude);
  const wrappedDifference = Math.min(angularDifference, 360 - angularDifference);
  assert.ok(wrappedDifference > 0.05, "changing from Colombo to Jaffna must change the calculated ascendant longitude for the same birth instant");
  for (const other of [jaffnaChart, galleChart, beliChart]) {
    assert.ok(Math.abs(other.planets.Moon.longitude - colomboChart.planets.Moon.longitude) < 1e-8, "planetary longitude must not change when only the observer location changes");
  }
  assert.ok([galleChart, beliChart].some(other => Math.abs(other.ascendant.longitude - colomboChart.ascendant.longitude) > 0.01), "at least one southern-city comparison must show a location-sensitive ascendant change");

  const app = fs.readFileSync(path.join(__dirname, "..", "app.js"), "utf8");
  const panchanga = fs.readFileSync(path.join(__dirname, "..", "panchanga.js"), "utf8");
  assert.match(app, /import \{ locations \} from "\.\/locations\.js\?v=20270102-1"/);
  assert.match(app, /new Observer\(city\.lat,city\.lon,0\)/);
  assert.match(app, /cityData\.lat\.toFixed\(5\)/);
  assert.match(panchanga, /import \{ locations \} from "\.\/locations\.js\?v=20270102-1"/);
  assert.match(panchanga, /latitude:city\.lat,longitude:city\.lon/);

  process.stdout.write(`Location gazetteer and city-sensitive chart smoke test passed: ${locations.length} locations; Colombo/Jaffna ascendant difference ${wrappedDifference.toFixed(4)} degrees.\\n`);
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
