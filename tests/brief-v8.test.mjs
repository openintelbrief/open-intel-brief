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
test("global developments prioritise recent reviewed, distinct developments",()=>{
 const rows=combineBriefs([],reviewedIncidents,now);
 const picks=globalDevelopments(rows,now);
 assert.equal(picks.length,3);
 assert.ok(picks.every(i=>i.reviewed&&i.why&&Date.parse(i.date)<=now&&Date.parse(i.date)>=now-7*86400000));
 const developments=picks.map(i=>i.developmentKey??i.id);
 assert.equal(new Set(developments).size,developments.length);
});


import {compareEditorialPriority,selectGlobalDevelopments} from "../lib/editorial-priority.ts";
import {fromReports,fromNews,editorialBriefs} from "../lib/brief.ts";
const clock=Date.parse("2026-12-27T10:00:00Z");
function item(id,significance,evidenceConfidence,hours,countries,extra={}){
 return {id,title:id,significance,evidenceConfidence,date:new Date(clock-hours*3600000).toISOString(),countries,url:"https://example.com/"+id,summary:"Dated, reviewed report.",why:"Documented consequences.",watch:"Official updates.",source:"Example",topic:"World",confidence:"Attributed",reviewed:true,...extra};
}
test("editorial priority ranks significance, confidence, then recency",()=>{
 const rows=[item("new-moderate","moderate","high",1,["AU"]),item("older-high","high","moderate",36,["US"]),item("new-high","high","moderate",2,["CU"]),item("stronger-evidence","high","high",72,["UA"])];
 assert.deepEqual(rows.slice().sort(compareEditorialPriority).map(i=>i.id),["stronger-evidence","new-high","older-high","new-moderate"]);
 assert.deepEqual(selectGlobalDevelopments(rows,clock).map(i=>i.id),["stronger-evidence","new-high","older-high"]);
});
test("global selection requires reviewed, assessed, recent evidence and never treats missing fields as low importance",()=>{
 const rows=[item("only-eligible","moderate","moderate",1,["AU"]),item("unreviewed","critical","high",1,["US"],{reviewed:false}),item("not-assessed",undefined,"high",1,["GB"]),item("low","low","high",1,["DE"]),item("uncorroborated","critical","low",1,["FR"]),item("old","critical","high",169,["NO"]),item("future","critical","high",-1,["SE"]),item("missing-source","high","high",2,["CA"],{url:""}),item("missing-why","high","high",2,["BR"],{why:" "})];
 assert.deepEqual(selectGlobalDevelopments(rows,clock).map(i=>i.id),["only-eligible"]);
 assert.equal(selectGlobalDevelopments(rows.filter(i=>i.id!=="only-eligible"),clock).length,0);
});
test("same-tier geographic diversity and development grouping do not displace stronger reports",()=>{
 const rows=[item("lead","critical","high",5,["US","CU"],{developmentKey:"crisis"}),item("related","high","high",1,["CU"],{developmentKey:"crisis"}),item("strong-overlap","high","high",2,["US"]),item("different-moderate","moderate","high",1,["AU"]),item("same-tier-diverse","high","high",3,["UA"])];
 assert.deepEqual(selectGlobalDevelopments(rows,clock).map(i=>i.id),["lead","same-tier-diverse","strong-overlap"]);
});
test("existing editorial and incident assessments are explicit; automatic sources never inherit significance",()=>{
 assert.ok(editorialBriefs.every(i=>i.significance&&i.evidenceConfidence));
 assert.ok(reviewedIncidents.every(i=>i.significance&&i.evidenceConfidence));
 const reviewed=fromReports(reviewedIncidents);
 assert.equal(reviewed.find(i=>i.id==="au-nz-woolworths-20261221").significance,"high");
 assert.equal(reviewed.find(i=>i.id==="us-navient-20261224").significance,"unassessed");
 const auto=fromReports([{...reviewedIncidents[0],mode:"automatic"}])[0];assert.equal(auto.significance,undefined);assert.equal(auto.evidenceConfidence,undefined);
 const raw=fromNews([{id:"headline",title:"Unconfirmed report",url:"https://example.com/headline",published:"2026-12-26T00:00:00Z",dateType:"published",source:"Example",category:"World",countries:["US"]}])[0];
 assert.equal(raw.reviewed,false);assert.equal(raw.significance,undefined);assert.equal(raw.evidenceConfidence,undefined);
});

 test("Confirmed evidence outranks High only within the same significance tier",()=>{
 const rows=[item("critical-high","critical","high",4,["AU"]),item("new-high","high","high",1,["CA"]),item("older-confirmed","high","confirmed",48,["GB"]),item("moderate-confirmed","moderate","confirmed",1,["NZ"])];
 assert.deepEqual(rows.sort(compareEditorialPriority).map(i=>i.id),["critical-high","older-confirmed","new-high","moderate-confirmed"]);
 assert.equal(editorialBriefs.find(i=>i.id==="au-cu-travel-advice-20261228").evidenceConfidence,"confirmed");
 });
