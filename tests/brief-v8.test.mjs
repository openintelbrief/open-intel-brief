import {test} from "node:test";
import assert from "node:assert/strict";
import {chartBounds,changeText} from "../lib/chart-math.ts";
import {combineBriefs,scopeBrief,inWindow,countryHeat,defaultBriefWindow} from "../lib/brief.ts";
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
 
import {topicSummary,reviewedSummary,globalDevelopments} from "../lib/situation-summary.ts";
import {reportGeography} from "../lib/report-geography.ts";
test("global and topic summaries identify national examples and avoid unrelated primary topics",()=>{
 const rows=combineBriefs([],reviewedIncidents,now);
 const au=rows.find(i=>i.id==="au-fuel-20261218");
 assert.equal(reviewedSummary([au],now).geography,"Australia");
 const civil=topicSummary("stability",[au],now);
 assert.match(civil.geography,/Worldwide overview/);
 assert.doesNotMatch(civil.text,/139 service stations/);
 const energy=topicSummary("energy",[au],now);
 assert.match(energy.text,/Australia/);
 assert.match(energy.geography,/Australia/);
});
test("geographic labels name explicit geographic subjects, not publisher origin",()=>{
 assert.equal(reportGeography([],"Protests resume in Beirut"),"Lebanon");
 assert.equal(reportGeography([],"Protests in Dhaka"),"Bangladesh");
 assert.equal(reportGeography(["AU"],"Retail fuel stockouts"),"Australia");
 assert.equal(reportGeography([],"New retail regulations"),"Location not established");
 assert.equal(reportGeography(["AU"],"Australian fuel availability"),"Australia");
});

test("empty 24-hour briefs default to seven days; active briefs default to 24h",()=>{
 const rows=combineBriefs([],reviewedIncidents,now);
 assert.equal(defaultBriefWindow([],now),7);
 assert.equal(defaultBriefWindow(rows,now),1);
 assert.equal(defaultBriefWindow(rows,now+3*86400000),7);
});
test("global developments prioritise recent reviewed, distinct geographic subjects",()=>{
 const rows=combineBriefs([],reviewedIncidents,now);
 const picks=globalDevelopments(rows,now);
 assert.equal(picks.length,3);
 assert.ok(picks.every(i=>i.reviewed&&i.why&&Date.parse(i.date)<=now&&Date.parse(i.date)>=now-7*86400000));
 const countries=picks.flatMap(i=>i.countries);
 assert.equal(new Set(countries).size,countries.length);
});
