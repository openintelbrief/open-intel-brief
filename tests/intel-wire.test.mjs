import {test} from "node:test";
import assert from "node:assert/strict";
import {selectIntelWire,wireStatus,publishedIntelWire} from "../lib/intel-wire.ts";
import {readFileSync} from "node:fs";
const now=Date.parse("2026-12-28T00:00:00Z");
const base={id:"a",title:"Diplomatic talks reported. Unrelated sentence.",summary:"Officials reported talks.",why:"Dialogue matters.",watch:"Official statements.",confidence:"Source-reported · ministry",source:"Ministry",url:"https://example.test/a",date:"2026-12-27T00:00:00Z",reviewed:true,evidenceConfidence:"high",countries:[],topic:"Geopolitics"};
test("wire does not conflate source statements or unverified claims with independent confirmation",()=>{
 assert.equal(wireStatus(base),"Source-reported");
 assert.equal(wireStatus({...base,confidence:"Independently corroborated by two sources"}),"Verified");
 assert.equal(wireStatus({...base,confidence:"Not independently verified"}),"Verification Pending");
 assert.equal(wireStatus({...base,evidenceConfidence:"low"}),"Verification Pending");
});
test("wire selects ten recent reviewed distinct reports and one sentence per headline",()=>{
 const pending={...base,id:"b",title:"Verification Pending — Reports of diplomatic tensions",confidence:"Verification Pending · attributed",evidenceConfidence:"low",url:"https://example.test/b",date:"2026-12-27T12:00:00Z"};
 const incidental={...base,id:"c",title:"Organisation",summary:"It reported service disruption. Recovery remains uncertain.",url:"https://example.test/c",date:"2026-12-27T11:00:00Z"};
 const result=selectIntelWire([base,pending,incidental,{...base,id:"future",date:"2026-12-29T00:00:00Z"},{...base,id:"unreviewed",reviewed:false,url:"https://example.test/unreviewed"},{...base,id:"old",date:"2026-12-01T00:00:00Z"},{...base,id:"duplicate",date:"2026-12-26T00:00:00Z"}],now,new Set(["c"]));
 assert.deepEqual(result.map(i=>i.id),["b","c","a"]);
 assert.equal(result[0].status,"Verification Pending");
 assert.equal(result[0].headline,"Reports of diplomatic tensions");assert.equal(result[1].headline,"Organisation — It reported service disruption.");assert.equal(result[2].headline,"Diplomatic talks reported.");
 assert.equal(selectIntelWire(Array.from({length:20},(_,n)=>({...base,id:String(n),url:"https://example.test/"+n})),now).length,10);
 assert.ok(publishedIntelWire(now).every(i=>i.url&&Date.parse(i.date)<=now));
});
test("homepage wire precedes key global developments and polls its own endpoint each minute",()=>{
 const home=readFileSync(new URL("../app/page.tsx",import.meta.url),"utf8");
 const component=readFileSync(new URL("../components/IntelWire.tsx",import.meta.url),"utf8");
 assert.ok(home.indexOf("<IntelWire ")>=0&&home.indexOf("<IntelWire ")<home.indexOf("<GlobalDevelopments "));
 assert.match(component,/REFRESH_MS=60000,ROTATION_MS=6000/);
 assert.match(component,/fetch\("\/api\/intel-wire"/);
 assert.doesNotMatch(component,/router\.refresh/);
});
