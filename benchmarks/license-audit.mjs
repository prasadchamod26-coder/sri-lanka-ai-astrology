import assert from "node:assert/strict";
import {readdir,readFile} from "node:fs/promises";
import {join} from "node:path";

const allowed=new Set([
  "MIT","ISC","BSD-2-Clause","BSD-3-Clause","Apache-2.0","0BSD",
  "CC0-1.0","Unlicense","BlueOak-1.0.0"
]);
const found=new Map();
async function inspectPackage(packageDir){
  let pkg;
  try{pkg=JSON.parse(await readFile(join(packageDir,"package.json"),"utf8"));}
  catch{return;}
  const name=pkg.name??packageDir;
  const version=pkg.version??"unknown";
  const license=typeof pkg.license==="string"?pkg.license:
    Array.isArray(pkg.licenses)?pkg.licenses.map(x=>x.type).join(" AND "):"";
  found.set(name+"@"+version,{name,version,license});
  await scanNodeModules(join(packageDir,"node_modules"));
}
async function scanNodeModules(dir){
  let entries;
  try{entries=await readdir(dir,{withFileTypes:true});}
  catch{return;}
  for(const entry of entries){
    if(!entry.isDirectory()||entry.name===".bin") continue;
    const path=join(dir,entry.name);
    if(entry.name.startsWith("@")){
      let scoped;
      try{scoped=await readdir(path,{withFileTypes:true});}catch{continue;}
      for(const child of scoped) if(child.isDirectory()) await inspectPackage(join(path,child.name));
    }else await inspectPackage(path);
  }
}
await scanNodeModules(new URL("./node_modules",import.meta.url).pathname);
assert(found.size>0,"No installed npm packages found; run npm install first.");
const failures=[];
for(const item of found.values()){
  if(!item.license){failures.push(item.name+"@"+item.version+": missing licence metadata");continue;}
  const ids=item.license.match(/[A-Za-z0-9][A-Za-z0-9.+-]*/g)??[];
  const licenceIds=ids.filter(id=>!["OR","AND","WITH","LicenseRef"].includes(id)&&!/^LicenseRef-/.test(id));
  if(licenceIds.length===0||licenceIds.some(id=>!allowed.has(id))){
    failures.push(item.name+"@"+item.version+": "+item.license);
  }
}
console.log("Audited installed npm packages:",found.size);
for(const item of [...found.values()].sort((a,b)=>a.name.localeCompare(b.name))){
  console.log(item.name+"@"+item.version+" — "+(item.license||"MISSING"));
}
assert.deepEqual(failures,[],"Unapproved npm dependency licences:\n"+failures.join("\n"));
console.log("JavaScript dependency licence audit passed.");
