import {test} from "node:test";
import assert from "node:assert/strict";
import {selectIntelWire,wireStatus,publishedIntelWire,isConflictRelated,publisherWireItems} from "../lib/intel-wire.ts";
import {presentLiveWire} from "../lib/wire-presentation.ts";
import {readFileSync} from "node:fs";
const now=Date.parse("2026-12-28T00:00:00Z");
const base={id:"a",title:"Diplomatic talks reported. Unrelated sentence.",summary:"Officials reported talks.",why:"Dialogue matters.",watch:"Official statements.",confidence:"Source-reported · ministry",source:"Ministry",url:"https://example.test/a",date:"2026-12-27T00:00:00Z",reviewed:true,significance:"high",evidenceConfidence:"high",countries:[],topic:"Geopolitics"};
test("wire does not conflate source statements or unverified claims with independent confirmation",()=>{
 assert.equal(wireStatus(base),"Source-reported");
 assert.equal(wireStatus({...base,confidence:"Independently corroborated by two sources"}),"Verified");
 assert.equal(wireStatus({...base,confidence:"Not independently verified"}),"Verification Pending");
 assert.equal(wireStatus({...base,evidenceConfidence:"low"}),"Verification Pending");
});
test("wire selects up to fifty recent reviewed distinct reports and one sentence per headline",()=>{
 const pending={...base,id:"b",title:"Verification Pending — Explosions reported in Lebanon",confidence:"Verification Pending · attributed",significance:"unassessed",evidenceConfidence:"low",url:"https://example.test/b",date:"2026-12-27T22:00:00Z"};
 const incidental={...base,id:"c",title:"Organisation",summary:"It reported service disruption. Recovery remains uncertain.",url:"https://example.test/c",date:"2026-12-27T11:00:00Z"};
 const result=selectIntelWire([base,pending,incidental,{...base,id:"future",date:"2026-12-29T00:00:00Z"},{...base,id:"unreviewed",reviewed:false,url:"https://example.test/unreviewed"},{...base,id:"old",date:"2026-12-01T00:00:00Z"},{...base,id:"duplicate",date:"2026-12-26T00:00:00Z"}],now,new Set(["c"]));
 assert.deepEqual(result.map(i=>i.id),["b","c","a"]);
 assert.equal(result[0].status,"Verification Pending");
 assert.equal(result[0].headline,"Explosions reported in Lebanon");assert.equal(result[1].headline,"Organisation — It reported service disruption.");assert.equal(result[2].headline,"Diplomatic talks reported.");
 assert.equal(selectIntelWire(Array.from({length:60},(_,n)=>({...base,id:String(n),url:"https://example.test/"+n})),now).length,50);
 assert.ok(publishedIntelWire(now).every(i=>i.url&&Date.parse(i.date)<=now));
});
test("homepage wire precedes key global developments and polls its own endpoint each minute",()=>{
 const home=readFileSync(new URL("../app/page.tsx",import.meta.url),"utf8");
 const component=readFileSync(new URL("../components/IntelWire.tsx",import.meta.url),"utf8");
 const stack=readFileSync(new URL("../components/HomePriorityStack.tsx",import.meta.url),"utf8");
 assert.match(home,/<HomePriorityStack main=\{.*<GlobalDevelopments .*<IntelWire initialItems=\{wire\}\/>/);
 assert.ok(stack.indexOf('className="home-wire-slot"')<stack.indexOf('className="home-primary-content"'));
 assert.match(component,/REFRESH_MS=60000,ROTATION_MS=6000/);
 assert.match(component,/fetch\("\/api\/intel-wire"/);
 assert.doesNotMatch(component,/router\.refresh/);
});

test("conflict related reports receive a pulse flag without classifying cyber incidents as armed conflict",()=>{
 assert.equal(isConflictRelated({...base,title:"Ceasefire under pressure after airstrikes"}),true);
 assert.equal(isConflictRelated({...base,title:"Company reports data breach",topic:"Cyber",summary:"Cyber warfare allegations are unverified."}),false);
 assert.equal(isConflictRelated({...base,title:"Diplomats meet to discuss trade"}),false);
 assert.equal(selectIntelWire([{...base,title:"Military action debated"}],now)[0].conflictRelated,true);
});
test("wire uses relative report timestamps, pointer gestures and reduced-motion-safe red styling",()=>{
 const component=readFileSync(new URL("../components/IntelWire.tsx",import.meta.url),"utf8");
 const css=readFileSync(new URL("../components/IntelWire.module.css",import.meta.url),"utf8");
 assert.match(component,/reportTime\(report.date/);
 assert.match(component,/onPointerMove=\{onPointerMove\}/);
 assert.match(component,/setPointerCapture/);
 assert.match(component,/newestFirst\(data.items\)/);
 assert.match(css,/touch-action:pan-y/);
 assert.match(css,/transition:transform 380ms/);
 assert.match(css,/@keyframes livePulse/);
 assert.match(css,/@keyframes conflictPulse/);
 assert.match(css,/prefers-reduced-motion:reduce/);
});

test("reviewed wire excludes low significance, stale moderate stories and non-event editorial features",()=>{
 const candidates=[{...base,id:"low",significance:"low"},{...base,id:"unassessed",significance:"unassessed"},{...base,id:"oldmoderate",significance:"moderate",date:"2026-12-26T23:59:59Z"},{...base,id:"oldhigh",date:"2026-12-25T23:59:59Z"},{...base,id:"feature",title:"The card or cash dilemma in the cyber attack world"},{...base,id:"eligible",significance:"moderate",date:"2026-12-27T23:00:00Z"}].map(i=>({...i,url:"https://example.test/"+i.id}));
 assert.deepEqual(selectIntelWire(candidates,now).map(i=>i.id),["eligible"]);
});

 test("confirmed official developments stay eligible in the wire; explicitly pending stays pending",()=>{
 const confirmed={...base,evidenceConfidence:"confirmed"};
 assert.equal(wireStatus(confirmed),"Verified");
 assert.equal(wireStatus({...confirmed,confidence:"Verification Pending"}),"Verification Pending");
 assert.equal(selectIntelWire([confirmed],now)[0].status,"Verified");
 assert.equal(selectIntelWire([{...confirmed,significance:"moderate"}],now).length,1);
 });

 test("existing production cron collects the wire without visitors and exposes real collection health",()=>{
 const cron=JSON.parse(readFileSync(new URL("../vercel.json",import.meta.url),"utf8"));
 const job=readFileSync(new URL("../app/api/news-refresh/route.ts",import.meta.url),"utf8");
 const api=readFileSync(new URL("../app/api/intel-wire/route.ts",import.meta.url),"utf8");
 const collector=readFileSync(new URL("../lib/wire-source-service.ts",import.meta.url),"utf8");
 const component=readFileSync(new URL("../components/IntelWire.tsx",import.meta.url),"utf8");
 assert.ok(cron.crons.some(i=>i.path==="/api/news-refresh"&&i.schedule==="*/5 * * * *"));
 assert.match(job,/Promise\.allSettled\(\[import\([^)]*\)\.then\(m=>m\.newsFeed\(\)\),breakingPublisherSnapshot\(\)\]\)/);
 assert.match(collector,/if\(!batches\.some\(b=>b\.ok\)\)throw/);
 assert.match(collector,/checkedAt:new Date\(\)\.toISOString\(\),responding:batches\.filter/);
 assert.match(api,/sourceHealth:snapshot\?\.sourceHealth\?\?null/);
 assert.match(component,/sourceHealth\.responding===0/);
 });

 test("explicitly selected low-significance and pending X/editorial leads enter the wire without promoting routine noise",()=>{
 const confirmed={...base,id:"daily",title:"Taiwan releases daily regional security report",liveWire:true,significance:"low",evidenceConfidence:"confirmed",confidence:"Confirmed official announcement; observations remain source-attributed",date:"2026-12-27T23:00:00Z"};
 const pending={...confirmed,id:"pending",url:"https://example.test/pending",title:"Verification Pending — Government announces border policy",significance:"unassessed",evidenceConfidence:"low",confidence:"Verification Pending"};
 assert.deepEqual(selectIntelWire([confirmed,pending],now).map(i=>i.status),["Verified","Verification Pending"]);
 assert.equal(selectIntelWire([{...confirmed,liveWire:false},{...pending,liveWire:false}],now).length,0);
 assert.equal(selectIntelWire([{...confirmed,reviewed:false},{...confirmed,date:"2026-12-20T23:59:59Z"},{...confirmed,title:"Opinion: Taiwan releases daily report"}],now).length,0);
 assert.ok(publishedIntelWire(Date.parse("2026-12-29T05:05:00Z")).some(i=>i.id==="tw-mnd-daily-summary-20261229"&&i.status==="Verified"));
 });

test("abbreviations never truncate publisher headlines or reviewed first sentences",()=>{
 const titles=[
  "(LEAD) N. Korea's Kim says has good feelings toward Trump",
  "N. Korea's Kim denounces U.S. strikes on Cuba",
  "(URGENT) N. Korean leader denounces U.S. strikes on Cuba",
  "UN Condemns U.S. Strikes while Miami cheers"
 ];
 for(const [n,title] of titles.entries()){
  const row={id:"abbr-"+n,title,url:"https://example.test/abbr/"+n,published:"2026-12-27T23:59:00Z",dateType:"published",source:"Publisher",sourceType:"media",region:"Asia-Pacific",category:"Geopolitics",wireEligible:true};
  const [item]=publisherWireItems([row],now);
  assert.equal(item.headline,title);
  assert.ok(item.summary.includes(title));
  assert.equal(selectIntelWire([{...base,title:title+". Further context follows."}],now)[0].headline,title+".");
 }
});

test("distinct numbered notices share an assessment topic but only same-notice revisions collapse",()=>{
 const notice={...base,source:"UKMTO warning 101-26",id:"notice-101",url:"https://example.test/notices/101",developmentKey:"shared-assessment"};
 const newer={...notice,id:"notice-101-revision",source:"Publisher; UKMTO warning 101-26",url:"https://example.test/notices/101/revision",date:"2026-12-27T19:00:00Z"};
 const separate={...notice,id:"notice-102",source:"UKMTO warning 102-26",url:"https://example.test/notices/102"};
 assert.deepEqual(selectIntelWire([notice,newer,separate],now).map(i=>i.id),["notice-101-revision","notice-102"]);
});

test("raw wire survives an editorial error, with identical source filtering and original times",async()=>{
 const leads=Array.from({length:55},(_,n)=>({id:String(n),title:"Government announces national policy "+n,url:"https://example.test/news/"+n,published:new Date(now-60000*(n+1)).toISOString(),dateType:"published",source:"Publisher",sourceType:"media",region:"Global",category:"Geopolitics",wireEligible:true}));
 const input=[...leads,{...leads[0],id:"reposted",published:new Date(now).toISOString()},{...leads[0],id:"noise",url:"https://example.test/opinion/noise",title:"Opinion: Government announces policy"}];
 const result=await presentLiveWire(now,input,()=>{throw new Error("Editorial unavailable");});
 assert.equal(result.editorialAvailable,false);
 assert.equal(result.items.length,50);
 assert.equal(result.items[0].date,leads[0].published);
 assert.ok(result.items.every(item=>item.status==="Verification Pending"));
 assert.ok(result.items.every(item=>item.id!=="publisher:noise"));
 const recovered=await presentLiveWire(now,input,()=>publishedIntelWire(now,input));
 assert.equal(recovered.editorialAvailable,true);
 assert.deepEqual(recovered.items,publishedIntelWire(now,input));
});

test("already verified campaign launch does not reappear as a pending publisher copy",()=>{
 const when=Date.parse("2027-01-02T03:14:12Z");
 const titles=[
  "U.S. and Israel launch new strikes against Iran after monthslong lull",
  "US and Israel launch strikes on Iran",
  "The U.S. and Israel have launched new strikes against Iran",
  "President Trump says US and Israel have launched joint campaign against Iran",
  "Trump says US and Israel have resumed strikes on Iran",
  "US, Israel launch strikes on Iran, Trump and Israeli military say"
 ];
 const rows=titles.map((title,n)=>({id:"repeat-"+n,title,url:"https://example.test/repeat/"+n,published:new Date(when-(n+1)*60000).toISOString(),dateType:"published",source:"Publisher",sourceType:"media",region:"Global",category:"Military",wireEligible:true}));
 const newClaims=[
  "US and Israel launch a new wave of strikes on Iran",
  "US and Israel consider new strikes on Iran",
  "US and Israel launch strikes on Iran as officials report casualties",
  "S. Korea to hold meeting on nationals' safety amid U.S.-Israeli strikes on Iran",
  "Iran launches strikes on Israel",
  "US and Israel launch strikes on Iraq"
 ].map((title,n)=>({...rows[n],id:"new-"+n,title,url:"https://example.test/new/"+n}));
 const result=publishedIntelWire(when,[...rows,...newClaims]);
 assert.ok(result.some(i=>i.id==="ir-us-new-strikes-report-20270101"&&i.status==="Verified"));
 assert.ok(rows.every(r=>!result.some(i=>i.id==="publisher:"+r.id)));
 assert.ok(newClaims.every(r=>result.some(i=>i.id==="publisher:"+r.id&&i.status==="Verification Pending")));
});

test("campaign duplicate logic requires a verified reviewed event and a bounded time window",async()=>{
 const {mergePublisherWire}=await import("../lib/wire-publisher.ts");
 const when=Date.parse("2027-01-02T03:14:12Z");
 const reviewed={id:"reviewed-launch",title:"United States and Israel launch strikes against Iran",headline:"United States and Israel launch strikes against Iran",summary:"The event was confirmed.",why:"",watch:"",status:"Verified",confidence:"Confirmed",source:"Official statements",url:"https://example.test/launch",date:new Date(when-3600000).toISOString(),conflictRelated:true};
 const lead={id:"different-publisher",title:"U.S. and Israel launch new strikes against Iran",url:"https://example.test/newspaper",published:new Date(when-60000).toISOString(),dateType:"published",source:"Publisher",sourceType:"media",region:"Global",category:"Military",wireEligible:true};
 assert.deepEqual(mergePublisherWire(when,[lead],[reviewed]).map(i=>i.id),["reviewed-launch"]);
 for(const status of ["Source-reported","Verification Pending"]){
  assert.ok(mergePublisherWire(when,[lead],[{...reviewed,status}]).some(i=>i.id==="publisher:"+lead.id));
 }
 assert.ok(mergePublisherWire(when,[lead],[{...reviewed,date:new Date(when-14*3600000).toISOString()}]).some(i=>i.id==="publisher:"+lead.id));
});
