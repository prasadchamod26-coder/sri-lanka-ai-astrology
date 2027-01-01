import { readFile, writeFile, mkdir } from "node:fs/promises";
import { getKundli, Observer } from "@prisri/jyotish";
import { getSkySnapshot, getAscendant } from "vedic-ephemeris";
import { requireUnambiguousUtc, runTimezoneSelfTests } from "./timezone.mjs";

const vectors = JSON.parse(await readFile(new URL("./vectors.json", import.meta.url), "utf8"));
runTimezoneSelfTests();

const RASHI_INDEX = new Map([
  ["Aries",0],["Taurus",1],["Gemini",2],["Cancer",3],["Leo",4],["Virgo",5],
  ["Libra",6],["Scorpio",7],["Sagittarius",8],["Capricorn",9],["Aquarius",10],["Pisces",11]
]);
function normalizeLongitude(obj) {
  for (const key of ["siderealLongitude", "siderealLon", "longitude", "eclipticLongitude"]) {
    if (Number.isFinite(obj?.[key])) return ((obj[key] % 360) + 360) % 360;
  }
  const sign = obj?.rashiName ?? obj?.rashi?.name;
  const signIndex = RASHI_INDEX.get(sign);
  const degree = Number(obj?.degree ?? obj?.rashiDeg);
  const minute = Number(obj?.minute ?? 0);
  if (signIndex !== undefined && Number.isFinite(degree) && Number.isFinite(minute)) {
    return signIndex * 30 + degree + minute / 60;
  }
  return null;
}
function angularDifference(a,b) {
  if (!Number.isFinite(a) || !Number.isFinite(b)) return null;
  const d = Math.abs(a-b) % 360;
  return Math.min(d,360-d);
}
function safe(value) {
  return JSON.parse(JSON.stringify(value, (_k,v) => v instanceof Date ? v.toISOString() : v));
}
const results = [];
for (const input of vectors.cases) {
  const utc = requireUnambiguousUtc(input.localDateTime, input.timezone);
  const date = new Date(utc);
  const observer = new Observer(input.latitude, input.longitude, 0);
  let prisri;
  try {
    const chart = getKundli(date, observer, { ayanamsa: "lahiri", houseSystem: "whole_sign" });
    prisri = {
      ascendant: { longitude: normalizeLongitude(chart.ascendant), rashiName: chart.ascendant?.rashiName ?? chart.ascendant?.rashi?.name ?? null, degree: chart.ascendant?.degree ?? null, minute: chart.ascendant?.minute ?? null, keys: Object.keys(chart.ascendant ?? {}) },
      planets: Object.fromEntries(Object.entries(chart.planets ?? {}).map(([name,p]) => [name, {
        longitude: normalizeLongitude(p), rashiName: p.rashiName ?? p.rashi?.name ?? null,
        degree: p.degree ?? null, minute: p.minute ?? null,
        nakshatra: p.nakshatra ?? null, keys: Object.keys(p ?? {})
      }]))
    };
  } catch (error) {
    prisri = { error: String(error) };
  }
  let lightweight;
  try {
    const sky = getSkySnapshot(date);
    const asc = getAscendant({ date, lat: input.latitude, lon: input.longitude });
    lightweight = {
      ayanamsa: sky.ayanamsa,
      ascendant: { longitude: asc.siderealLon, rashi: asc.rashi?.name, degree: asc.rashiDeg, nakshatra: asc.nakshatra?.name, pada: asc.nakshatraPada },
      planets: Object.fromEntries(Object.entries(sky.planets ?? {}).map(([name,p]) => [name, {
        longitude: p.siderealLon, rashi: p.rashi?.name, degree: p.rashiDeg,
        nakshatra: p.nakshatra?.name, pada: p.nakshatraPada, retrograde: p.retrograde
      }]))
    };
  } catch (error) {
    lightweight = { error: String(error) };
  }
  const comparisons = {};
  if (!prisri.error && !lightweight.error) {
    comparisons.ascendantDeltaDegrees = angularDifference(prisri.ascendant?.longitude, lightweight.ascendant?.longitude);
    comparisons.planets = {};
    for (const name of Object.keys(lightweight.planets ?? {})) {
      comparisons.planets[name] = angularDifference(prisri.planets?.[name]?.longitude, lightweight.planets[name]?.longitude);
    }
  }
  results.push({ id: input.id, localDateTime: input.localDateTime, timezone: input.timezone, utc, place: input.place, coordinates: [input.latitude,input.longitude], prisri, vedicEphemeris: lightweight, pairwiseDifferencesDegrees: comparisons });
}
const report = {
  schemaVersion: 1, generatedAt: new Date().toISOString(),
  status: "candidate-output-capture-only; no engine approved",
  candidates: {"@prisri/jyotish":"1.1.15","vedic-ephemeris":"1.0.0","Swiss Ephemeris":"external licensed reference only"},
  vectors: results,
  interpretation: "Do not infer accuracy from agreement between candidates. Compare against independently verified Swiss Ephemeris/JHora reference vectors after legal review."
};
await mkdir(new URL("./results/", import.meta.url), {recursive:true});
const out = new URL("./results/latest.json", import.meta.url);
await writeFile(out, JSON.stringify(report,null,2)+"\n");
console.log("Wrote benchmarks/results/latest.json");
console.log("Vectors:", results.length, "| Prisri errors:", results.filter(x=>x.prisri.error).length, "| vedic-ephemeris errors:", results.filter(x=>x.vedicEphemeris.error).length);
