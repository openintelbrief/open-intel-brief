import test from "node:test";
import assert from "node:assert/strict";
import {warningSources,warningHazard,groupPublicWarnings} from "../lib/national-warnings.ts";
import {navalRegister,historicalEngagements,navalEngagements} from "../lib/naval-register.ts";
const now=Date.parse("2026-12-26T11:30:00Z");
const w={id:"a",country:"AU",source:"Official",url:"https://example.test",kind:"official",severity:"Severe",event:"Storm",expires:"2026-12-26T13:00:00Z",issued:"2026-12-26T10:00:00Z",hazard:"weather"};
test("warnings group per country with non-weather priorities and no expired warnings",()=>{
 const groups=groupPublicWarnings([w,{...w,id:"b",event:"Flood"},{...w,id:"c",country:"BH",event:"Air-raid public safety warning",hazard:"civil"},{...w,id:"d",event:"Snow",expires:"2026-12-26T10:30:00Z"}],now);
 assert.equal(groups.length,2);assert.equal(groups[0].country,"BH");assert.equal(groups[0].other.length,1);assert.equal(groups[1].weather.length,2);
});
test("weather classification does not suppress civil warning or geophysical alert",()=>{
 assert.equal(warningHazard("Tornado warning","Met"),"weather");assert.equal(warningHazard("Air-raid warning","Security"),"civil");assert.equal(warningHazard("Tsunami warning","Geo"),"disaster");assert.equal(warningHazard("Evacuation instruction","Met"),"civil");
});
test("WMO static registry has broad country coverage, unique IDs and HTTPS sources",()=>{
 assert.ok(new Set(warningSources.flatMap(s=>s.country?[s.country]:[])).size>=100);
 assert.equal(new Set(warningSources.map(s=>s.id)).size,warningSources.length);
 assert.ok(warningSources.every(s=>s.url.startsWith("https://")));
});
test("carrier register has core nations, names and attributable references without live tracking fields",()=>{
 for(const country of ["US","CN","GB","FR","RU","IN","IT"])assert.ok(navalRegister.some(r=>r.country===country&&r.kind==="Fleet carrier"));
 assert.equal(navalRegister.filter(r=>r.country==="US"&&r.kind==="Fleet carrier").length,11);
 assert.equal(navalRegister.filter(r=>r.country==="CN"&&r.kind==="Fleet carrier").length,3);
 assert.ok(navalRegister.every(r=>r.source&&r.url.startsWith("https://")&&!Object.keys(r).some(k=>/lat|lon|position|coordinates|route/i.test(k))));
 assert.equal(new Set(navalRegister.map(r=>r.id)).size,navalRegister.length);
});
test("historical archive requires completed and aged event; no upcoming or current tracking",()=>{
 assert.equal(historicalEngagements(now).length,navalEngagements.length);
 const e=navalEngagements[0];assert.equal(historicalEngagements(now,[{...e,month:"2026-12"},{...e,month:"2027-01"},{...e,completed:false}]).length,0);
});
