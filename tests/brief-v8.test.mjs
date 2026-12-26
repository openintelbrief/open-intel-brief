import {test} from "node:test";
import assert from "node:assert/strict";
import {chartBounds,changeText} from "../lib/chart-math.ts";
import {combineBriefs,scopeBrief,inWindow,countryHeat} from "../lib/brief.ts";
import {reviewedIncidents} from "../lib/incident-snapshots.ts";
import {mergeReports} from "../lib/incident-reports.ts";
const now=Date.parse("2026-12-26T10:00:00Z");
test("historical population scale excludes fake zero; flat and negative series stay finite",()=>{
 const [min,max]=chartBounds([24000000,27000000]);assert.ok(min>0);assert.ok(max>27000000);
 assert.ok(chartBounds([100,100])[0]<100);assert.ok(chartBounds([-3,-1])[1]<0);
 assert.match(changeText(139,128),/\+11/);assert.match(changeText(4.85,4.85,true),/Unchanged/);assert.match(changeText(82,84,false,true),/unavailable/i);
});
test("brief windows and scope do not substitute historical material or country guesses",()=>{
 const rows=combineBriefs([],reviewedIncidents,now);assert.ok(inWindow(rows,1,now).every(i=>Date.parse(i.date)>=now-86400000));
 assert.ok(inWindow(rows,1,now).length>=2);assert.ok(scopeBrief(rows,"PT").every(i=>i.countries.includes("PT")));
 assert.ok(scopeBrief(rows,undefined,"cyber").every(i=>i.topic==="Cyber"));assert.ok(!scopeBrief(rows,"TV").length);
 const heat=countryHeat(rows,30,now);assert.ok(heat.AU>0);assert.ok(heat.PT>0);assert.equal(heat.TV,undefined);
});
test("separate reviewed organisations in a shared roundup survive indexing and country tags remain",()=>{
 const r=mergeReports(reviewedIncidents,[]);assert.ok(r.some(i=>i.id==="de-munichre-20261210"));assert.ok(r.some(i=>i.id==="ch-nestle-20261210"));assert.ok(r.some(i=>i.id==="be-nl-lighthouse-20261210"));
 assert.ok(r.some(i=>i.countries.includes("PE")));assert.ok(r.some(i=>i.countries.includes("ZA")));
});
