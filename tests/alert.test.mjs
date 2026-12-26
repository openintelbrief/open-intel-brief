import {test} from "node:test";
import assert from "node:assert/strict";
import {calculateAlert,alertDomains,alertSnapshot,getAlertEvidence} from "../lib/alert.ts";
const now=Date.parse("2026-12-26T10:00:00Z");
const all=(level=3)=>alertDomains.map(d=>({id:d.id,domain:d.id,level,reason:"Fixture",date:"2026-12-25T00:00:00Z",title:d.label,source:"Fixture",url:"https://example.test",countries:["AU"],reviewed:true}));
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
test("CAL cannot inherit global scores and history remains dated and reconstructable",()=>{
 assert.equal(calculateAlert(all(),now,"NZ").level,null);
 assert.equal(calculateAlert(all().map(e=>({...e,countryLevel:2})),now,"AU").level,2);
 const r=alertSnapshot(now);
 assert.equal(r.history.length,14);
 assert.equal(r.history.at(-1).level,r.level);
 assert.ok(getAlertEvidence().every(e=>e.reviewed&&e.url&&e.reason));
 assert.equal(getAlertEvidence().some(e=>e.id==="us-navient-20261224"),false);
});

test("every one of the 195 directory countries has an independent CAL or explicitly unrated result",async()=>{
 const {countryAlertDirectory,countryAlertSummary}=await import("../lib/country-alerts.ts");
 const directory=countryAlertDirectory(now);
 assert.equal(Object.keys(directory).length,195);
 assert.equal(directory.AU.level,null);
 assert.ok(directory.AU.coverage>0);
 assert.equal(directory.AU.strongest,3);
 assert.equal(countryAlertSummary(calculateAlert([],now,"AU")).strongest,null);
 assert.equal(countryAlertSummary(calculateAlert(all(2),now,"AU")).level,2);
});
