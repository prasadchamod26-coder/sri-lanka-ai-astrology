import assert from "node:assert/strict";
import { writeFile } from "node:fs/promises";
import { getKundli, Observer } from "@prisri/jyotish";

const windows = [
  {id:"sun-2025",body:"Sun",start:"2025-04-01T00:00:00Z",end:"2025-05-01T00:00:00Z",lat:6.9271,lon:79.8612,place:"Colombo"},
  {id:"moon-2025",body:"Moon",start:"2025-08-01T00:00:00Z",end:"2025-08-08T00:00:00Z",lat:9.6615,lon:80.0255,place:"Jaffna"},
  {id:"ascendant-colombo",body:"Ascendant",start:"2025-04-14T00:00:00Z",end:"2025-04-15T00:00:00Z",lat:6.9271,lon:79.8612,place:"Colombo",strideMs:300000},
  {id:"ascendant-hambantota",body:"Ascendant",start:"2025-04-14T00:00:00Z",end:"2025-04-15T00:00:00Z",lat:6.1429,lon:81.1212,place:"Hambantota",strideMs:300000},
  {id:"ascendant-jaffna",body:"Ascendant",start:"2025-04-14T00:00:00Z",end:"2025-04-15T00:00:00Z",lat:9.6615,lon:80.0255,place:"Jaffna",strideMs:300000}
];
const specs=[
  {kind:"rashi",field:"rashiName",step:30},
  {kind:"nakshatra",field:"nakshatra",step:360/27},
  {kind:"pada",field:"pada",step:360/108}
];
const norm=x=>((x%360)+360)%360;
function state(ms,w){
  const chart=getKundli(new Date(ms),new Observer(w.lat,w.lon,0),{ayanamsa:"lahiri",houseSystem:"whole_sign"});
  const p=w.body==="Ascendant"?chart.ascendant:chart.planets?.[w.body];
  const longitude=Number(p?.longitude??p?.siderealLongitude??p?.siderealLon);
  if(!Number.isFinite(longitude)) throw new Error("Missing "+w.body+" longitude");
  const lon=norm(longitude);
  return {longitude:lon,rashi:Math.floor(lon/30),nakshatra:Math.floor(lon/(360/27)),pada:Math.floor(lon/(360/108))};
}
const events=[];
for(const w of windows){
  const start=Date.parse(w.start),end=Date.parse(w.end),stride=3600000;
  let t0=start,s0=state(t0,w);
  while(t0<end){
    const t1=Math.min(end,t0+(w.strideMs??stride)),s1=state(t1,w);
    for(const spec of specs){
      if(s0[spec.field]===s1[spec.field]) continue;
      let lo=t0,hi=t1;
      while(hi-lo>100){
        const mid=Math.floor((lo+hi)/2);
        if(state(mid,w)[spec.field]===s0[spec.field]) lo=mid; else hi=mid;
      }
      const at=Math.floor((lo+hi)/2),before=state(at-1000,w),after=state(at+1000,w),near=state(at,w);
      const nearest=norm(Math.round(near.longitude/spec.step)*spec.step);
      const error=Math.abs(((near.longitude-nearest+540)%360)-180);
      const event={id:w.id+"-"+spec.kind+"-"+Math.round(at/1000),window:w.id,body:w.body,place:w.place,
        latitude:w.lat,longitude:w.lon,kind:spec.kind,boundaryLongitude:nearest,
        crossingUtc:new Date(at).toISOString(),bracketBeforeUtc:new Date(at-1000).toISOString(),
        bracketAfterUtc:new Date(at+1000).toISOString(),candidateLongitude:near.longitude,
        boundaryErrorDegrees:error,before:before[spec.field],after:after[spec.field]};
      assert.notEqual(event.before,event.after);
      assert(error<0.01,"Boundary root error "+error+" at "+event.id);
      events.push(event);
    }
    t0=t1;s0=s1;
  }
}
for(const spec of specs) assert(events.some(e=>e.kind===spec.kind),"No "+spec.kind+" crossing found");
for(const place of ["Colombo","Hambantota","Jaffna"]) assert(events.some(e=>e.body==="Ascendant"&&e.place===place),"No ascendant events for "+place);
const report={schemaVersion:2,generatedAt:new Date().toISOString(),
  method:"Planetary windows scanned hourly; Sri Lankan ascendants scanned every five minutes at three locations. Every detected rashi/nakshatra/pada crossing is bisected to <=100 ms and classifications sampled one second either side.",
  conventions:{ayanamsa:"Lahiri",rashiDegrees:30,nakshatraDegrees:360/27,padaDegrees:360/108},
  status:"candidate boundary diagnostics; Swiss Ephemeris cross-check required",coverage:{ascendantCities:["Colombo","Hambantota","Jaffna"],ascendantScanStepMinutes:5,classificationOffsetsSeconds:[-1,1]},events};
await writeFile(new URL("./results/boundary-events.json",import.meta.url),JSON.stringify(report,null,2)+"\n");
console.log("Boundary transitions:",events.length,Object.fromEntries(specs.map(s=>[s.kind,events.filter(e=>e.kind===s.kind).length])));
