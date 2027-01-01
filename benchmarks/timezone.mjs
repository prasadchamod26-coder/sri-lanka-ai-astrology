import assert from "node:assert/strict";

function partsAt(timestamp, timeZone) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone, year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", second: "2-digit",
    hourCycle: "h23"
  }).formatToParts(new Date(timestamp));
  return Object.fromEntries(parts.filter(p => p.type !== "literal").map(p => [p.type, Number(p.value)]));
}

function sameWallClock(p, target) {
  return p.year === target.year && p.month === target.month && p.day === target.day &&
    p.hour === target.hour && p.minute === target.minute;
}

function offsetAt(timestamp, timeZone) {
  const p = partsAt(timestamp, timeZone);
  const asUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
  return asUtc - Math.floor(timestamp / 1000) * 1000;
}

export function localWallTimeCandidates(localDateTime, timeZone) {
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(localDateTime);
  if (!match) throw new TypeError("Use YYYY-MM-DDTHH:mm local wall time");
  const [, ys, mos, ds, hs, mins] = match;
  const target = {year:+ys, month:+mos, day:+ds, hour:+hs, minute:+mins};
  const naive = Date.UTC(target.year, target.month-1, target.day, target.hour, target.minute);
  const roundTrip = new Date(naive);
  if (roundTrip.getUTCFullYear() !== target.year || roundTrip.getUTCMonth()+1 !== target.month ||
      roundTrip.getUTCDate() !== target.day || target.hour > 23 || target.minute > 59) {
    throw new RangeError("Invalid calendar date or time");
  }
  const candidates = new Set();
  for (let delta = -36; delta <= 36; delta += 3) {
    const probe = naive + delta * 3600000;
    const candidate = naive - offsetAt(probe, timeZone);
    if (sameWallClock(partsAt(candidate, timeZone), target)) candidates.add(candidate);
  }
  return [...candidates].sort((a,b)=>a-b).map(ms=>new Date(ms).toISOString());
}

export function requireUnambiguousUtc(localDateTime, timeZone) {
  const candidates = localWallTimeCandidates(localDateTime, timeZone);
  if (candidates.length === 0) throw new RangeError("This local time does not exist in the selected time zone");
  if (candidates.length > 1) throw new RangeError("This local time is ambiguous; user must choose an offset");
  return candidates[0];
}

export function runTimezoneSelfTests() {
  const zone = "Asia/Colombo";
  assert.equal(requireUnambiguousUtc("1997-08-12T12:00", zone), "1997-08-12T06:00:00.000Z");
  assert.equal(requireUnambiguousUtc("2006-04-14T23:50", zone), "2006-04-14T17:50:00.000Z");
  assert.equal(requireUnambiguousUtc("2006-04-15T00:10", zone), "2006-04-14T18:40:00.000Z");
  assert.equal(requireUnambiguousUtc("2000-02-29T23:55", zone), "2000-02-29T17:55:00.000Z");
}
