import assert from "node:assert/strict";
import {writeFile} from "node:fs/promises";
import {getKundli,Observer} from "@prisri/jyotish";

const source="https://packolkata.imd.gov.in/panchang/en";
const publishedDate="2027-01-01";
const reportedEndIst="2027-01-01T17:30:00+05:30";
const observer=new Observer(23.1833,82.5,0);
function snapshot(iso){
  const chart=getKundli(new Date(iso),observer,{ayanamsa:"lahiri",houseSystem:"whole_sign"});
  const moon=chart.planets?.Moon;
  if(!moon||!Number.isFinite(moon.longitude)) throw new Error("Missing Moon position");
  return {longitude:((moon.longitude%360)+360)%360,
    nakshatra:String(typeof moon.nakshatra==="string"?moon.nakshatra:moon.nakshatra?.name??"").trim(),
    rashi:String(moon.rashiName??moon.rashi?.name??"").trim()};
}
const beforeIso="2027-01-01T17:29:00+05:30";
const afterIso="2027-01-01T17:31:00+05:30";
const sunriseIso="2027-01-01T06:42:00+05:30";
const before=snapshot(beforeIso),after=snapshot(afterIso),sunrise=snapshot(sunriseIso);
assert.equal(before.nakshatra.toLowerCase(),"chitra","Official Panchang says Chitra ends at 17:30 IST");
assert.equal(after.nakshatra.toLowerCase(),"swati","Official Panchang says Swati follows Chitra");
assert.equal(sunrise.rashi.toLowerCase(),"libra","Official Panchang says Moon is in Tula at sunrise");
let lo=Date.parse(beforeIso),hi=Date.parse(afterIso);
while(hi-lo>1000){
  const mid=Math.floor((lo+hi)/2);
  if(snapshot(new Date(mid).toISOString()).nakshatra.toLowerCase()==="chitra") lo=mid;
  else hi=mid;
}
const crossing=new Date(Math.floor((lo+hi)/2)).toISOString();
const published=Date.parse(reportedEndIst);
const differenceSeconds=(Date.parse(crossing)-published)/1000;
assert(Math.abs(differenceSeconds)<=120,"Candidate/official nakshatra end differs by more than 120 seconds: "+differenceSeconds);
const report={
  schemaVersion:1,source,sourceTitle:"Rashtriya Panchang — India Meteorological Department, Positional Astronomy Centre",
  sourceDate:publishedDate,sourceTimezone:"Asia/Kolkata (IST, UTC+05:30)",
  sourceFacts:{nakshatra:"Chitra",publishedEndIst:reportedEndIst,nextNakshatra:"Swati",moonRashiAtSunrise:"Tula",sunriseIst:sunriseIso},
  candidate:{ayanamsa:"Lahiri",observer:"Central Station of India coordinates (23°11′N, 82°30′E)",before,after,sunrise,crossingUtc:crossing},
  differenceSecondsFromPublishedEnd:differenceSeconds,
  status:"single-day independent official Panchang cross-check; not broad production certification",
  notes:"Official Rashtriya Panchang states that nakshatra end times are geocentric and applicable at all places; its time is IST. Its ayanamsa baseline is documented separately and must be reconciled with the exact Lahiri implementation for larger-scale testing."
};
await writeFile(new URL("./results/official-panchang-reference.json",import.meta.url),JSON.stringify(report,null,2)+"\n");
console.log("Official Panchang cross-check passed; nakshatra transition delta seconds:",differenceSeconds);
