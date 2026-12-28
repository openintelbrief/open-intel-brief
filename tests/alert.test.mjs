import {test} from "node:test";
import assert from "node:assert/strict";
import {calculateAlert,alertDomains,alertSnapshot,getAlertEvidence} from "../lib/alert.ts";
const now=Date.parse("2026-12-26T10:00:00Z");
const all=(level=3)=>alertDomains.map(d=>({id:d.id,domain:d.id,level,reason:"Fixture",date:"2026-12-25T00:00:00Z",title:d.label,source:"Fixture",url:"https://example.test",countries:["AU"],reviewed:true,sourceType:"official"}));
test("GAL requires sufficient eligible reviewed weighted coverage, never treats absent data as normal",()=>{
 assert.equal(calculateAlert([],now).level,null);
 assert.equal(calculateAlert(all().slice(0,3),now).coverage,65);
 assert.equal(calculateAlert(all().slice(0,3),now).level,null);
 assert.equal(calculateAlert(all().map(e=>({...e,reviewed:false})),now).level,null);
 assert.equal(calculateAlert(all().map(e=>({...e,date:"2026-12-01T00:00:00Z"})),now).level,null);
 assert.equal(calculateAlert(all().map(e=>({...e,date:"2026-12-27T00:00:00Z"})),now).level,null);
});
test("GAL retains highest domain score, weights observed domains and requires explicit systemic approval for 4/5",()=>{
 assert.equal(calculateAlert(all(5),now).level,3);
 const data=all(5); data[0]={...data[0],level:4,systemicApproved:true};
 assert.equal(calculateAlert(data,now).level,4);
 data[0]={...data[0],level:5,systemicApproved:true};
 assert.equal(calculateAlert(data,now).level,5);
 assert.equal(calculateAlert([...all(2),{...all(2)[0],level:4}],now).score,2.6);
});
test("NAL cannot inherit global scores and history remains dated and reconstructable",()=>{
 assert.equal(calculateAlert(all(),now,"NZ").level,null);
 assert.equal(calculateAlert(all().map(e=>({...e,countryLevel:2})),now,"AU").level,2);
 const r=alertSnapshot(now);
 assert.equal(r.history.length,14);
 assert.equal(r.history.at(-1).level,r.level);
 assert.ok(getAlertEvidence().every(e=>e.reviewed&&e.url&&e.reason));
 assert.equal(getAlertEvidence().some(e=>e.id==="us-navient-20261224"),false);
});

test("every one of the 195 directory countries has an independent NAL or explicitly unrated result",async()=>{
 const {countryAlertDirectory,countryAlertSummary}=await import("../lib/country-alerts.ts");
 const directory=countryAlertDirectory(now);
 assert.equal(Object.keys(directory).length,195);
 assert.ok(directory.AU.level>=1 && directory.AU.level<=3);
 assert.ok(directory.AU.coverage>0);
 assert.equal(directory.AU.strongest,3);
 assert.ok(Object.values(directory).filter(x=>x.level!==null).length>=190);
 assert.ok(directory.VA.level>=1 && directory.VA.level<=3);assert.equal(directory.VA.baselineOnly,true);
 assert.equal(directory.UA.level,4);assert.equal(directory.SD.level,4);assert.equal(directory.HT.level,4);assert.equal(directory.PS.level,4);
 assert.equal(countryAlertSummary(calculateAlert([],now,"AU")).strongest,null);
 assert.equal(countryAlertSummary(calculateAlert(all(2),now,"AU")).level,2);
});

test("NAL publishes provisional sparse evidence, but never scores no evidence or inflates confidence with annual baselines",()=>{
 const one=all(2).slice(0,1);
 const partial=calculateAlert(one,now,"AU");
 assert.equal(partial.level,2); assert.match(partial.confidence,/Low confidence/);
 const baseline={...all(1)[0],baseline:true,observationPeriod:"2025"};
 assert.equal(calculateAlert([baseline],now).level,null);
 const structural=calculateAlert([baseline],now,"AU");
 assert.equal(structural.level,1);assert.equal(structural.recentCoverage,0);assert.match(structural.confidence,/Very low.*baseline only/);
 assert.equal(calculateAlert([{...baseline,observationPeriod:"2020"}],now,"AU").level,null);
 assert.equal(calculateAlert([baseline,{...one[0],level:3}],now,"AU").level,3);
 assert.equal(calculateAlert([baseline,{...one[0],level:5,systemicApproved:true,reviewed:false}],now,"AU").level,1);
});
test("NAL severe crisis override needs explicit reviewed national systemic evidence and cannot alter GAL",()=>{
 const crisis={...all(2)[0],level:3,countryLevel:5,nationalOverride:5,systemicApproved:true};
 const result=calculateAlert([crisis,...all(1).slice(1)],now,"AU");
 assert.equal(result.level,5);assert.equal(result.override,5);
 assert.notEqual(calculateAlert([crisis,...all(1).slice(1)],now).level,5);
 assert.equal(calculateAlert([{...crisis,systemicApproved:false}],now,"AU").level,3);
 assert.equal(calculateAlert([{...crisis,baseline:true,observationPeriod:"2025",level:3,countryLevel:3}],now,"AU").override,null);
});

test("Reviewed media contributes 60% relative domain weight; duplicate coverage and unreviewed headlines cannot increase influence",()=>{
 const primary=all(2);
 const report={...primary[0],id:"media-review",level:3,sourceType:"media"};
 const data=[report,...primary.slice(1)];
 const result=calculateAlert(data,now,"AU");
 assert.equal(result.domains[0].sourceWeight,.6);
 assert.equal(result.coverage,100);assert.equal(result.effectiveRecentCoverage,88);
 assert.equal(result.score,2.2);
 assert.equal(calculateAlert([...data,{...report,id:"duplicate"}],now,"AU").score,result.score);
 assert.equal(calculateAlert([...data,{...report,id:"unreviewed",level:5,reviewed:false}],now,"AU").score,result.score);
 const mediaOnly=calculateAlert([{...report,level:5,countryLevel:5,systemicApproved:true,nationalOverride:5}],now,"AU");
 assert.equal(mediaOnly.level,3);assert.equal(mediaOnly.override,null);assert.equal(mediaOnly.effectiveRecentCoverage,18);
 assert.match(mediaOnly.confidence,/Very low/);
 assert.equal(calculateAlert([{...report,level:2},primary[0]],now,"AU").domains[0].sourceWeight,1);
});

test("corroborated strategic escalation adds a bounded GAL adjustment; independent crises not article volume",()=>{
 const fixture=(publisher,eventId="crisis-a",extra={})=>({...all(2)[0],id:publisher+eventId,level:3,countryLevel:3,countries:["AU","NZ"],sourceType:"media",url:"https://example.test/"+publisher+eventId,strategicEscalation:{eventId,publisher,directlyExposedCountries:["AU"]},...extra});
 const a=fixture("Reuters"),b=fixture("AFP"),c=fixture("AP");
 const base=all(2);const pair=[...base,a,b];
 const r=calculateAlert(pair,now);
 assert.equal(r.strategicAdjustment,.2);assert.equal(r.strategicEscalations.length,1);
 assert.equal(calculateAlert([...pair,c],now).score,r.score);
 assert.equal(calculateAlert([...base,a,{...b,strategicEscalation:a.strategicEscalation}],now).strategicAdjustment,0);
 assert.equal(calculateAlert([...base,a,{...b,url:a.url}],now).strategicAdjustment,0);
 assert.equal(calculateAlert([...base,a,{...b,reviewed:false}],now).strategicAdjustment,0);
 assert.equal(calculateAlert([...base,a,{...b,date:"2026-12-18T00:00:00Z"}],now).strategicAdjustment,0);
 assert.equal(calculateAlert([...base,a,{...b,date:"2026-12-27T00:00:00Z"}],now).strategicAdjustment,0);
 assert.equal(calculateAlert([a,b],now).level,null);
 assert.equal(calculateAlert([a,b],now).strategicAdjustment,0);
 assert.equal(calculateAlert([...pair,fixture("Reuters","crisis-b"),fixture("AFP","crisis-b",{sourceType:"official"}),fixture("Reuters","crisis-c"),fixture("AFP","crisis-c")],now).strategicAdjustment,.5);
 assert.equal(calculateAlert([...all(3),a,b],now).level,3);
 assert.equal(calculateAlert(pair,now,"AU").level,3);
 assert.equal(calculateAlert(pair,now,"AU").nationalEscalationFloor,3);
 assert.equal(calculateAlert(pair,now,"NZ").nationalEscalationFloor,null);
 assert.equal(calculateAlert([...base,a],now,"AU").nationalEscalationFloor,null);
});
test("December 27 Cuba evidence raises scoped watch and NAL plus GAL without severe-crisis override",()=>{
 const t=Date.parse("2026-12-27T02:30:00Z"),global=alertSnapshot(t),cuba=alertSnapshot(t,"CU");
 assert.equal(global.level,3);assert.equal(global.baseScore,2.36);assert.equal(global.score,2.56);
 assert.equal(cuba.level,3);assert.equal(cuba.nationalEscalationFloor,3);
 assert.equal(alertSnapshot(t,"US").nationalEscalationFloor,null);
 assert.equal(global.systemicApproved,false);
});

test("Cuba strike now contributes to alert evidence without double-scoring the escalation",()=>{
 const early=alertSnapshot(Date.parse("2026-12-28T08:20:00Z"),"CU");
 const t=Date.parse("2026-12-28T10:00:00Z"),c=alertSnapshot(t,"CU"),g=alertSnapshot(t);
 assert.equal(early.level,3);assert.ok(early.domains[0].evidence.some(e=>e.id==="us-cu-strike-initial-20261228"));
 assert.equal(c.level,3);assert.equal(g.level,3);assert.ok(c.domains[0].evidence.some(e=>e.id==="us-cu-strike-announcement-20261228"));
 assert.ok(g.domains[0].evidence.some(e=>e.id==="us-cu-strike-announcement-20261228"));
 assert.equal(g.strategicEscalations.filter(e=>e.id==="us-cuba-pressure").length,1);
 assert.equal(c.override,null);
});
