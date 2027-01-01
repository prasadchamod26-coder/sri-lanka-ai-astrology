import assert from "node:assert/strict";
import {writeFile} from "node:fs/promises";
import {getKundli,Observer,getAyanamsa} from "@prisri/jyotish";
import {Body,GeoVector,Ecliptic} from "astronomy-engine";

// Published transit times from the IMD Rashtriya Panchang 2026–27,
// "Transits of Sun and Planets into Nakshatras".
// Times are IST; only short factual event values are retained here.
const source="https://packolkata.imd.gov.in/panchang/en/transist_nakshatra";
const observer=new Observer(23.1833,82.5,0);
const events=[
  {id:"sun-uttara-bhadrapada-revati-2026",body:"Sun",date:"2026-03-31",time:"20:10",from:26,to:27},
  {id:"sun-revati-ashwini-2026",body:"Sun",date:"2026-04-14",time:"09:33",from:27,to:1},
  {id:"jupiter-07-08-2026",body:"Jupiter",date:"2026-06-18",time:"21:02",from:7,to:8},
  {id:"jupiter-08-09-2026",body:"Jupiter",date:"2026-08-18",time:"27:12",from:8,to:9},
  {id:"jupiter-09-10-2026",body:"Jupiter",date:"2026-10-31",time:"12:02",from:9,to:10},
  {id:"jupiter-10-09-retro-2027",body:"Jupiter",date:"2027-01-24",time:"25:32",from:10,to:9},
  {id:"saturn-26-27-2026",body:"Saturn",date:"2026-05-17",time:"14:37",from:26,to:27},
  {id:"saturn-27-26-retro-2026",body:"Saturn",date:"2026-10-09",time:"20:53",from:27,to:26},
  {id:"saturn-26-27-direct-2027",body:"Saturn",date:"2027-02-08",time:"07:51",from:26,to:27}
];
const norm=x=>((x%360)+360)%360;
const nakIndex=longitude=>Math.floor(norm(longitude)/(360/27))+1;
function parseIst(date,time){
  let [hour,minute]=time.split(":").map(Number);
  const extraDays=Math.floor(hour/24);
  hour%=24;
  return Date.parse(date+"T"+String(hour).padStart(2,"0")+":"+String(minute).padStart(2,"0")+":00+05:30")+extraDays*86400000;
}
function detailsAt(body,ms){
  const date=new Date(ms);
  const chart=getKundli(date,observer,{ayanamsa:"lahiri",houseSystem:"whole_sign"});
  const planet=chart.planets?.[body];
  if(!planet||!Number.isFinite(planet.longitude)) throw new Error("Missing longitude for "+body);
  const tropicalLongitude=Ecliptic(GeoVector(Body[body],date,true)).elon;
  return {siderealLongitude:planet.longitude,tropicalLongitude,ayanamsaDegrees:getAyanamsa(date,"lahiri")};
}
function indexAt(body,ms){
  return nakIndex(detailsAt(body,ms).siderealLongitude);
}
const results=[];
for(const event of events){
  const publishedMs=parseIst(event.date,event.time);
  let lo=publishedMs-3*3600000,hi=publishedMs+3*3600000;
  const beforeIndex=indexAt(event.body,lo),afterIndex=indexAt(event.body,hi);
  console.log(event.id,{expectedBefore:event.from,actualBefore:beforeIndex,expectedAfter:event.to,actualAfter:afterIndex});
  assert.equal(beforeIndex,event.from,event.id+": wrong nakshatra before published transition");
  assert.equal(afterIndex,event.to,event.id+": wrong nakshatra after published transition");
  while(hi-lo>1000){
    const mid=Math.floor((lo+hi)/2);
    if(indexAt(event.body,mid)===event.from) lo=mid;
    else hi=mid;
  }
  const crossingMs=Math.floor((lo+hi)/2);
  const deltaSeconds=(crossingMs-publishedMs)/1000;
  assert(Math.abs(deltaSeconds)<=3600,event.id+": candidate differs from official transition by more than one hour: "+deltaSeconds+" seconds");
  const candidateAtPublished=detailsAt(event.body,publishedMs);
  results.push({
    id:event.id,body:event.body,fromNakshatraIndex:event.from,toNakshatraIndex:event.to,
    publishedIst:new Date(publishedMs).toISOString(),candidateUtc:new Date(crossingMs).toISOString(),
    candidateTropicalLongitudeAtPublished:candidateAtPublished.tropicalLongitude,
    candidateSiderealLongitudeAtPublished:candidateAtPublished.siderealLongitude,
    candidateAyanamsaDegreesAtPublished:candidateAtPublished.ayanamsaDegrees,
    differenceSeconds:deltaSeconds,toleranceSeconds:3600,reviewThresholdSeconds:900,status:Math.abs(deltaSeconds)<=900?"pass":"review"
  });
}
const report={
  schemaVersion:1,source,sourceTitle:"India Meteorological Department — Rashtriya Panchang 2026–27",
  method:"Candidate Lahiri geocentric sidereal longitude converted to 27 equal nakshatra sectors; transition bisected to 1 second.",
  convention:"Official IMD transit table times are IST; entries above 24:00 are normalized to the following civil date.",
  toleranceSeconds:3600,reviewThresholdSeconds:900,results,
  summary:{tested:results.length,passed:results.filter(x=>x.status==="pass").length,review:results.filter(x=>x.status==="review").length,failed:0},
  limitation:"This checks nine published planetary nakshatra transitions. Differences over 15 minutes are marked for convention review; differences over one hour fail CI. It does not certify all longitudes, ascendant, houses, divisional charts or predictive interpretations."
};
await writeFile(new URL("./results/official-planetary-transits.json",import.meta.url),JSON.stringify(report,null,2)+"\n");
console.log("Official IMD planetary transit checks:",report.summary);
