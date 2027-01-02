const assert = require("node:assert/strict");

(async () => {
  const { buildGuidance } = await import("../report-guidance.mjs");
  const chart = {
    ascendant: { rashi: 4 },
    planets: {
      Sun: { rashi: 2, dignity: "neutral" },
      Moon: { rashi: 3, dignity: "neutral" },
      Mars: { rashi: 6, dignity: "own" },
      Mercury: { rashi: 2, dignity: "neutral" },
      Jupiter: { rashi: 10, dignity: "debilitated" },
      Venus: { rashi: 3, dignity: "neutral" },
      Saturn: { rashi: 12, dignity: "neutral" },
      Rahu: { rashi: 6, dignity: "neutral" },
      Ketu: { rashi: 12, dignity: "neutral" }
    }
  };
  const activeMaha = { planet: "Jupiter" };
  const activeAntar = { planet: "Venus" };
  const futureAntars = [
    { mahaPlanet: "Jupiter", planet: "Mars", startTime: "2027-02-01T00:00:00Z", endTime: "2028-01-01T00:00:00Z" },
    { mahaPlanet: "Jupiter", planet: "Mercury", startTime: "2028-01-01T00:00:00Z", endTime: "2028-10-01T00:00:00Z" }
  ];
  const result = buildGuidance({ chart, activeMaha, activeAntar, futureAntars });
  assert.ok(Number.isFinite(result.current.financeScore));
  assert.ok(Number.isFinite(result.current.careerScore));
  assert.equal(result.current.mahaPlanet, "Jupiter");
  assert.equal(result.current.antarPlanet, "Venus");
  assert.ok(Array.isArray(result.financialWindows));
  assert.ok(Array.isArray(result.careerWindows));
  assert.ok(result.careerPlanets.length > 0);
  for (const period of [...result.financialWindows, ...result.careerWindows]) {
    assert.ok(period.score >= 2.5, "only periods above the documented shortlist threshold should be returned");
  }
  process.stdout.write("Practical life timing guidance tests passed.\n");
})().catch(error => {
  process.stderr.write(String(error.stack || error) + "\n");
  process.exitCode = 1;
});
