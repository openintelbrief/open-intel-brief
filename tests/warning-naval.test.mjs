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

import {contributedIdentityGroups,recentFleetObservations,observationFor,contributedFleetObservations} from "../lib/naval-contribution.ts";
test("contributed roster adds individual vessel identities without group or location fields",()=>{
 const names=contributedIdentityGroups.flatMap(g=>g.names);
 assert.equal(names.length,28);
 assert.equal(new Set(names).size,names.length);
 assert.ok(names.every(name=>navalRegister.some(v=>v.name===name)));
 assert.ok(contributedFleetObservations.every(r=>Object.keys(r).sort().join(",")==="date,hull,source,status,url"));
});
test("dated contributor observations expire after 28 days and unknown stays unknown",()=>{
 const date=Date.parse("2026-12-27T00:00:00Z");
 const observations=recentFleetObservations(date);
 assert.equal(observations.length,4);
 assert.equal(observationFor("USS Gerald R. Ford (CVN-78)",observations).status,"Maintenance reported");
 assert.equal(observationFor("USS Theodore Roosevelt (CVN-71)",observations),undefined);
 assert.equal(recentFleetObservations(Date.parse("2027-01-19T00:00:00Z")).length,0);
 assert.equal(recentFleetObservations(Date.parse("2026-12-01T00:00:00Z")).length,0);
});

import {parseMaradAdvisories,currentRegionalReports,referencedMaritimeRegions,regionalSeed} from "../lib/maritime-regions.ts";
test("regional advisories map only named broad regions, active and within 28 days",()=>{
 const now=Date.parse("2026-12-27T00:00:00Z");
 const html="<h2>Active Advisories</h2><table><tr><td>2026-017-Gulf of Guinea-security advisory</td><td>Active</td><td>12/22/2026</td><td>06/20/2027</td></tr><tr><td>2026-016-Caribbean-security advisory</td><td>Active</td><td>11/20/2026</td><td>06/20/2027</td></tr><tr><td>2026-018-Baltic Sea-security advisory</td><td>Cancelled</td><td>12/22/2026</td><td>06/20/2027</td></tr></table>";
 const rows=parseMaradAdvisories(html,now);
 assert.equal(rows.length,1);assert.equal(rows[0].region,"Gulf of Guinea");assert.equal(rows[0].kind,"official-advisory");
 assert.deepEqual(referencedMaritimeRegions("Shipping costs in the Red Sea and Strait of Hormuz"),["Red Sea / Gulf of Aden","Persian Gulf / Hormuz"]);
 assert.equal(currentRegionalReports(regionalSeed,Date.parse("2027-02-01T00:00:00Z")).length,0);
 assert.ok(new Set(currentRegionalReports(regionalSeed,now).map(r=>r.region)).size>=6);
 assert.throws(()=>parseMaradAdvisories("<html>Access denied</html>",now));
});
