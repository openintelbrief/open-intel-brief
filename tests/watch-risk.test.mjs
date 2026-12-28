import test from "node:test";
import assert from "node:assert/strict";
import {watchRisk,watchRiskOverview,riskWatches} from "../lib/watch-risk.ts";
import {conflicts} from "../lib/conflicts.ts";
const now=Date.parse("2026-12-26T11:30:00Z");
const cyber=riskWatches.find(w=>w.id==="cyber");
const fixture={id:"test",domain:"cyber",level:2,reason:"Reviewed evidence",title:"test",source:"Official",date:"2026-12-25T00:00:00Z",url:"https://www.cisa.gov/",sourceType:"official",countries:["US"],reviewed:true};
test("overview includes all existing conflict watch destinations and all core topics",()=>{
 const rows=watchRiskOverview(now);
 assert.equal(new Set(rows.map(r=>r.id)).size,rows.length);
 assert.ok(conflicts.every(c=>rows.some(r=>r.href===c.href)));
 assert.ok(rows.every(r=>r.href.startsWith("/")));
 assert.equal(rows.find(r=>r.id==="russia-ukraine").level,4);
 assert.equal(rows.find(r=>r.id==="iran-hormuz").level,2);
 assert.equal(rows.find(r=>r.id==="cyber").level,2);
 assert.equal(rows.find(r=>r.id==="myanmar").level,3);
 assert.equal(rows.find(r=>r.id==="civil").level,null);
});
test("no, unrelated, stale, future, annual or unreviewed evidence never yields normal",()=>{
 for(const rows of [[],[{...fixture,domain:"energy"}],[{...fixture,date:"2026-11-01"}],[{...fixture,date:"2026-12-27"}],[{...fixture,baseline:true}],[{...fixture,reviewed:false}],[{...fixture,nationalOnly:true}]]) assert.equal(watchRisk(cyber,rows,now).level,null);
 assert.equal(watchRisk(cyber,[{...fixture,level:1}],now).level,1);
});
test("explicit official systemic approval required for levels 4 and 5; media not sufficient",()=>{
 assert.equal(watchRisk(cyber,[{...fixture,level:5}],now).level,3);
 assert.equal(watchRisk(cyber,[{...fixture,level:5,systemicApproved:true,sourceType:"media"}],now).level,3);
 assert.equal(watchRisk(cyber,[{...fixture,level:4,systemicApproved:true}],now).level,4);
 assert.equal(watchRisk(cyber,[{...fixture,level:5,systemicApproved:true}],now).level,5);
});
test("conflict rating is explicitly scoped and source weights break equal-level ties",()=>{
 const uk=riskWatches.find(w=>w.id==="russia-ukraine");
 assert.equal(watchRisk(uk,[{...fixture,id:"other",domain:"geopolitics",countryLevel:5,systemicApproved:true}],now).level,null);
 const a=watchRisk(cyber,[{...fixture,id:"media",sourceType:"media"},{...fixture,id:"official"}],now);
 assert.equal(a.evidence.sourceWeight,1);
});

test("updated Cuba watch is elevated on reviewed, dated evidence",()=>{
 const watch=watchRiskOverview(Date.parse("2026-12-27T02:30:00Z")).find(w=>w.id==="cuba-us");
 assert.equal(watch.level,3);
 assert.ok(watch.evidence.url);
});

test("the Cuba watch cites the presidential announcement and remains Elevated",()=>{
 const row=watchRiskOverview(Date.parse("2026-12-28T08:20:00Z")).find(r=>r.id==="cuba-us");
 assert.equal(row.level,3);
 assert.match(row.evidence.reason,/US president announced a military strike in Havana/);
 assert.match(row.evidence.url,/precision-strike-against-cuba-2026-12-28/);
});

test("Cuba has a dedicated conflict watch, one rating, and latest source",()=>{
 const rows=watchRiskOverview(Date.parse("2026-12-28T10:00:00Z"));
 const watch=rows.filter(r=>r.id==="cuba-us");
 assert.equal(watch.length,1);assert.equal(watch[0].href,"/conflicts/cuba-us");assert.equal(watch[0].level,3);
 assert.match(watch[0].evidence.url,/cuban-envoy-spain-condemns/);
});
