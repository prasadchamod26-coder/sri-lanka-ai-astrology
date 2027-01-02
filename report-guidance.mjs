// Deterministic, transparent interpretation layer for the existing birth-chart engine.
// It does not calculate planetary positions or claim certainty about future events.
const SIGN_LORDS = ["Mars","Venus","Mercury","Moon","Sun","Mercury","Venus","Mars","Jupiter","Saturn","Saturn","Jupiter"];
const FINANCE_LORD_WEIGHTS = {2:2,11:2,5:1,9:1,10:1,6:0.5};
const CAREER_LORD_WEIGHTS = {10:2,11:2,6:1,3:1,2:1,5:0.5,9:0.5};
const FINANCE_PLACEMENTS = new Set([2,5,9,10,11]);
const CAREER_PLACEMENTS = new Set([3,5,6,9,10,11]);

function houseOf(chart, planet) {
  const p = chart?.planets?.[planet];
  if (!p || !Number.isFinite(p.rashi) || !Number.isFinite(chart?.ascendant?.rashi)) return null;
  return ((p.rashi - chart.ascendant.rashi + 12) % 12) + 1;
}
function ruledHouses(chart, planet) {
  if (!Number.isFinite(chart?.ascendant?.rashi)) return [];
  return Array.from({length:12}, (_, i) => i + 1)
    .filter(h => SIGN_LORDS[(chart.ascendant.rashi + h - 2 + 12) % 12] === planet);
}
function planetScore(chart, planet, area) {
  const p = chart?.planets?.[planet];
  const h = houseOf(chart, planet);
  if (!p || h === null) return null;
  const weights = area === "finance" ? FINANCE_LORD_WEIGHTS : CAREER_LORD_WEIGHTS;
  let score = ruledHouses(chart, planet).reduce((sum, house) => sum + (weights[house] || 0), 0);
  const placements = area === "finance" ? FINANCE_PLACEMENTS : CAREER_PLACEMENTS;
  if (placements.has(h)) score += 1;
  if (h === 8 || h === 12) score -= 1.5;
  if (h === 6 && area === "finance") score -= 0.5;
  if (p.dignity === "exalted") score += 1;
  if (p.dignity === "own") score += 0.5;
  if (p.dignity === "debilitated") score -= 1;
  if (p.isCombust) score -= 0.5;
  return score;
}
function periodScore(chart, mahaPlanet, antarPlanet, area) {
  const maha = planetScore(chart, mahaPlanet, area);
  const antar = planetScore(chart, antarPlanet, area);
  if (maha === null || antar === null) return null;
  return maha * 0.55 + antar * 0.75;
}
function rankedPeriods(chart, periods, area) {
  return periods.map(period => ({
    ...period,
    score: periodScore(chart, period.mahaPlanet, period.planet, area)
  })).filter(period => period.score !== null && period.score >= 2.5)
    .sort((a,b) => new Date(a.startTime) - new Date(b.startTime))
    .slice(0,4);
}
export function buildGuidance({chart, activeMaha, activeAntar, futureAntars = []}) {
  const current = activeMaha && activeAntar ? {
    mahaPlanet: activeMaha.planet,
    antarPlanet: activeAntar.planet,
    financeScore: periodScore(chart, activeMaha.planet, activeAntar.planet, "finance"),
    careerScore: periodScore(chart, activeMaha.planet, activeAntar.planet, "career")
  } : null;
  const careerPlanets = Object.keys(chart?.planets || {})
    .map(planet => ({planet, score: planetScore(chart, planet, "career")}))
    .filter(x => x.score !== null)
    .sort((a,b) => b.score - a.score)
    .slice(0,3);
  return {
    current,
    financialWindows: rankedPeriods(chart, futureAntars, "finance"),
    careerWindows: rankedPeriods(chart, futureAntars, "career"),
    careerPlanets
  };
}
