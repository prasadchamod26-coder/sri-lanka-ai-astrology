const assert = require("node:assert/strict");
const {
  getKundli,
  Observer,
  checkMangalDosha,
  getGocharAnalysis,
  getTransitPositions
} = require("@prisri/jyotish");

const birth = new Date("1997-06-06T04:50:00.000Z");
const asOf = new Date("2027-01-02T12:00:00.000Z");
const observer = new Observer(6.9271, 79.8612, 0);
const chart = getKundli(birth, observer, {
  ayanamsa: "lahiri",
  houseSystem: "whole_sign"
});

assert.ok(chart.ascendant?.rashi, "birth chart must contain an ascendant");
for (const name of ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn", "Rahu", "Ketu"]) {
  assert.ok(Number.isFinite(chart.planets?.[name]?.longitude), `missing longitude for ${name}`);
}
assert.ok(Array.isArray(chart.dasha?.mahadashas) && chart.dasha.mahadashas.length > 0, "Vimshottari dasha tree must be present");
assert.ok(chart.dasha.mahadashas.some(period => Array.isArray(period.antars)), "dasha tree must contain antardasha periods");

const mangal = checkMangalDosha(chart);
assert.equal(typeof mangal.hasDosha, "boolean", "Mangal Dosha check must return a boolean result");

const gochar = getGocharAnalysis(chart, asOf, observer);
assert.equal(typeof gochar.specialTransits?.sadeSati?.status, "boolean", "Sade Sati status must be available");
assert.equal(typeof gochar.specialTransits?.dhaiya?.status, "boolean", "Dhaiya status must be available");
assert.ok(Number.isFinite(gochar.planets?.Jupiter?.rashi), "Jupiter transit position must be available");
assert.ok(Number.isFinite(gochar.planets?.Saturn?.rashi), "Saturn transit position must be available");

const futurePositions = getTransitPositions(new Date("2027-07-01T00:00:00.000Z"), undefined, "lahiri");
for (const name of ["Jupiter", "Saturn", "Rahu", "Ketu"]) {
  assert.ok(Number.isFinite(futurePositions[name]?.rashi), `future transit position missing for ${name}`);
}

process.stdout.write("Astrology engine integration smoke test passed.\\n");
