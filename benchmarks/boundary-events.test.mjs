import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
const report=JSON.parse(await readFile(new URL("./results/boundary-events.json",import.meta.url),"utf8"));
assert(report.events.length>0);
for(const kind of ["rashi","nakshatra","pada"]) assert(report.events.some(e=>e.kind===kind),"Missing "+kind);
for(const place of ["Colombo","Hambantota","Jaffna"]) assert(report.events.some(e=>e.body==="Ascendant"&&e.place===place),"Missing ascendant coverage: "+place);
for(const e of report.events){
  assert.notEqual(e.before,e.after,e.id);
  assert.equal(Date.parse(e.bracketAfterUtc)-Date.parse(e.bracketBeforeUtc),2000);
  assert(e.boundaryErrorDegrees<0.01,e.id+" boundary error");
}
console.log("Validated "+report.events.length+" boundary transitions");
