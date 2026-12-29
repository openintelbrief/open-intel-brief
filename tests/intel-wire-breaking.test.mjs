import {test} from "node:test";
import assert from "node:assert/strict";
import {publishedIntelWire,publisherWireItems,originalPublisherPublications} from "../lib/intel-wire.ts";
import {strategicHeadline,parseNews,mediaFeedSources} from "../lib/feed-parsers.ts";
import {selectGlobalDevelopments} from "../lib/editorial-priority.ts";
import {editorialBriefs} from "../lib/brief.ts";
const now=Date.parse("2026-12-28T01:20:00Z");
const row={id:"example",title:"Sudan recalls ambassador amid diplomatic tensions",url:"https://example.test/news/1",published:"2026-12-28T01:18:00Z",source:"Publisher",sourceType:"media",dateType:"published",region:"Africa",category:"Geopolitics",countries:["SD"]};
test("fresh breaking publisher leads are shown only as pending, with original dates",()=>{
 const old={...row,id:"old",url:"https://example.test/news/old",published:"2026-12-20T12:00:00Z"},indexed={...row,id:"indexed",url:"https://example.test/news/indexed",dateType:"indexed"},sports={...row,id:"sport",url:"https://example.test/news/sport",title:"Celebrity gossip about ambassador"};
 const entries=publisherWireItems([row,old,indexed,sports],now);assert.equal(entries.length,1);assert.equal(entries[0].status,"Verification Pending");assert.equal(entries[0].date,row.published);
 const wire=publishedIntelWire(now,[row]);assert.equal(wire[0].id,"publisher:example");assert.ok(wire.some(i=>i.id==="lb-beirut-fire-20261228"));assert.ok(!selectGlobalDevelopments(editorialBriefs,now).some(i=>i.id==="lb-beirut-fire-20261228"));
});
test("explosion reports retain broad geographical context but not cause claims or tactical details",()=>{
 const signal=strategicHeadline("Explosions rock Beirut amid disputed claims of strikes");assert.ok(signal?.strategic);assert.deepEqual(signal.countries,["LB"]);assert.equal(signal.title,"Explosions reported · Lebanon");
});

test("rolling liveblogs are not treated as discrete recent articles, duplicate election headlines are grouped",()=>{const a={...row,id:"e1",title:"Serbia presidential election results announced",url:"https://example.test/news/e1"},b={...a,id:"e2",title:"Serbian presidential election winner declared",url:"https://example.test/news/e2"},blog={...row,id:"blog",url:"https://example.test/liveblog/today"};assert.equal(publisherWireItems([blog],now).length,0);assert.equal(publishedIntelWire(now,[a,b]).filter(i=>i.title.includes("presidential election")).length,1);assert.equal(strategicHeadline("Explosion reported in Beirut").category,"Civil stability");});
test("combined live wire rotates up to fifty distinct newest-first publisher and reviewed stories",()=>{const leads=Array.from({length:60},(_,n)=>({...row,id:"lead-"+n,url:"https://example.test/breaking/"+n,title:"Sudan recalls ambassador amid diplomatic tensions "+n,published:new Date(now-(n+1)*1000).toISOString()}));const wire=publishedIntelWire(now,[...leads,{...leads[0]}]);assert.equal(wire.length,50);assert.equal(wire[0].id,"publisher:lead-0");assert.equal(wire.at(-1).id,"publisher:lead-49");assert.ok(wire.every((i,n)=>n===0||Date.parse(wire[n-1].date)>=Date.parse(i.date)));assert.ok(wire.every(i=>i.status==="Verification Pending"));assert.equal(new Set(wire.map(i=>i.url)).size,50);});

test("live wire fails closed on commentary, explainers, routine news and generic security keywords",()=>{
 const cases=[
 "The card or cash dilemma in the cyber attack world",
 "How to protect your business during a cyberattack",
 "Why sanctions could change the global economy",
 "Analysis: Sudan recalls ambassador amid tensions",
 "Opinion: the future of the ceasefire",
 "Diplomatic tensions and an uncertain future",
 "Cyberattack risk increases as companies consider payment options",
 "Conflict-related development · Lebanon",
 "Regional security and diplomatic report · Sudan",
 "Could military intervention happen in Cuba?",

 ];
 const rejected=cases.map((title,n)=>({...row,id:"r"+n,title,url:"https://example.test/news/"+n}));
 rejected.push({...row,title:"Vodafone confirms UK customer data breach",url:"https://example.test/opinion/vodafone"});
 assert.equal(publisherWireItems(rejected,now).length,0);
 const accepted=["Government announces annual diplomatic summit","Vodafone confirms UK customer data breach","Electrolux says cyberattack may impact 18,000 customers","Sudan recalls ambassador to Ethiopia","CARICOM offers to mediate between Cuba and the US","Sudan declares Ethiopia an aggressor state","Serbia presidential election results announced","Explosions reported in Lebanon","Government issues tsunami warning"];
 assert.equal(publisherWireItems(accepted.map((title,n)=>({...row,id:"a"+n,title,url:"https://example.test/news/a"+n})),now).length,accepted.length);
});
test("wire RSS uses every section and original headline before rewrites; broader news feed still retains non-wire stories",()=>{
 const source=mediaFeedSources.find(s=>s.id==="abc-world");
 const stamp="2026-12-28T01:18:00Z";
 const entries=[
 {title:"The card or cash dilemma in the cyber attack world",path:"dilemma",sections:["Cyber Security"]},
 {title:"Why explosions are reported in Beirut",path:"explainer",sections:["World"]},
 {title:"Sudan recalls ambassador amid diplomatic tensions",path:"comment",sections:["World","Opinion"]},
 {title:"Vodafone confirms UK customer data breach",path:"opinion-folder",sections:["News Analysis"]},
 {title:"Electrolux says cyberattack may affect 18,000 customers",path:"electrolux",sections:["News","Cyber Security"]},
 {title:"Explosions reported in Beirut",path:"explosions",sections:["World"]},
 ];
 const xml="<rss><channel>"+entries.map(i=>"<item><title>"+i.title+"</title><link>https://www.abc.net.au/news/"+i.path+"</link><pubDate>"+stamp+"</pubDate>"+i.sections.map(s=>"<category>"+s+"</category>").join("")+"</item>").join("")+"</channel></rss>";
 const normal=parseNews(xml,source,now);
 assert.ok(normal.some(i=>i.title.includes("card or cash dilemma")));
 const selected=parseNews(xml,source,now,true);
 assert.deepEqual(selected.map(i=>i.url.split("/").at(-1)),["electrolux","explosions"]);
 assert.ok(selected.every(i=>i.wireEligible===true));
 assert.equal(publisherWireItems(selected,now).length,2);
});

test("a reviewed strike announcement replaces the matched pending item, not unrelated Cuba reports",()=>{
 // Reviewed source publication was 09:52 UTC; test after that publication.
 const now=Date.parse("2026-12-28T10:00:00Z");
 const conflicting={id:"duplicate-cuba",title:"Explosions reported · Cuba / United States; cause unconfirmed",url:"https://www.aljazeera.com/video/newsfeed/2026/12/28/smoke-rises-and-explosions-heard-above-cuba-after-us-strikes?traffic_source=rss",published:"2026-12-28T08:35:44.000Z",source:"Al Jazeera",region:"North America",category:"Military",sourceType:"media",dateType:"published",countries:["CU","US"],strategic:true,wireEligible:true};
 const distinct={...conflicting,id:"distinct-cuba",title:"Cuba declares state of emergency",url:"https://example.test/distinct-cuba"};
 const rows=publishedIntelWire(now,[conflicting,distinct]);
 assert.ok(!rows.some(r=>r.id==="publisher:duplicate-cuba"));
 assert.ok(rows.some(r=>r.id==="publisher:distinct-cuba"));
 assert.equal(rows.find(r=>r.id==="us-cu-strike-announcement-20261228")?.status,"Source-reported");
});

test("an Atom updated stamp alone does not turn an old story into breaking news",()=>{
 const source={id:"example",name:"Example",url:"https://example.test/feed",region:"Global",kind:"World",hosts:["example.test"],sourceType:"media"};
 const xml='<feed><entry><title>Sudan recalls ambassador amid diplomatic tensions</title><link rel="alternate" href="https://example.test/story"/><updated>2026-12-28T01:19:00Z</updated></entry></feed>';
 assert.equal(parseNews(xml,source,now,true).length,0);
 const both=xml.replace("<updated>","<published>2026-12-27T18:00:00Z</published><updated>");
 const lead=parseNews(both,source,now,true)[0];
 assert.equal(lead.published,"2026-12-27T18:00:00.000Z");
 assert.equal(publisherWireItems([lead],now)[0].date,"2026-12-27T18:00:00.000Z");
});
test("duplicate links cannot restart the same article's breaking window",()=>{
 const first={...row,published:"2026-12-20T18:00:00Z"};
 const update={...row,url:row.url+"?rss=1"};
 assert.deepEqual(originalPublisherPublications([update,first]),[first]);
 assert.equal(publisherWireItems([update,first],now).length,0);
 assert.equal(publisherWireItems([update,{...first,url:"https://example.test/news/separate"}],now).length,1);
});
test("Beirut follow-up is merged into the reviewed account without confusing incident and publication dates",()=>{
 const at=Date.parse("2026-12-28T10:00:00Z");
 const followup={...row,id:"lb-followup",title:"Explosions reported · Lebanon",countries:["LB"],url:"https://www.aljazeera.com/video/newsfeed/2026/12/28/hezbollah-mp-says-beirut-shoe-factory-blast-was-caused-by-chemical-fire?traffic_source=rss",published:"2026-12-28T07:20:59Z",wireEligible:true};
 const items=publishedIntelWire(at,[followup]);
 assert.ok(!items.some(i=>i.id==="publisher:lb-followup"));
 const reviewed=items.find(i=>i.id==="lb-beirut-fire-20261228");
 assert.equal(reviewed.incidentDate,"2026-12-27T23:21:00Z");
 assert.equal(reviewed.date,"2026-12-27T23:59:57Z");
 assert.match(reviewed.title,/MP attributes/);
});

test("political reaction retains the development; generic labels cannot bypass wire eligibility",()=>{
 const title="Democratic and Republican lawmakers condemn ‘unprovoked’ US airstrikes on Cuba";
 const signal=strategicHeadline(title);
 assert.equal(signal.title,"US lawmakers from both parties condemn military action · United States / Cuba");
 assert.equal(signal.category,"Geopolitics");
 const at=Date.parse("2026-12-28T15:00:00Z"),published="2026-12-28T14:04:17Z";
 const lead={...row,title:signal.title,countries:signal.countries,category:signal.category,published,wireEligible:true};
 assert.equal(publisherWireItems([lead],at).length,1);
 assert.match(publisherWireItems([lead],at)[0].why,/Legislative opposition/);
 assert.equal(publisherWireItems([{...lead,title:"Conflict-related development · United States / Cuba"}],at).length,0);
 assert.equal(publisherWireItems([{...lead,title:"Regional security and diplomatic report · United States / Cuba"}],at).length,0);
 const article={...lead,url:"https://www.theguardian.com/world/2026/dec/28/cuba-military-strike-us-congress-reaction"};
 const wire=publishedIntelWire(at,[article]);
 assert.ok(wire.some(i=>i.id==="us-cu-congress-reaction-20261228"&&i.status==="Source-reported"));
 assert.ok(!wire.some(i=>i.id==="publisher:"+article.id));
});

test("fresh strategic diplomatic and civilian developments retain specific context without operational details",()=>{
 const source=mediaFeedSources.find(s=>s.id==="aljazeera");
 const examples=[
 ["Cuba severs diplomatic ties with US after strikes","Diplomatic relations severed"],
 ["Cuba calls for emergency meeting of UN Security Council after US strikes","Emergency UN meeting requested"],
 ["New Zealand warns against travel to Cuba after strikes","Public travel or safety advisory issued"],
 ["Major airlines halt flights to Cuba after US air strikes","Civilian airline services suspended"],
 ["Russian strikes cut power supplies in Ukraine","Electricity supply disruption reported"],
 ];
 const rejected=[
 "Could Cuba sever diplomatic ties with US after strikes?",
 "Opinion: Cuba calls for emergency meeting of UN Security Council",
 "Cuba denies it cut diplomatic ties with US",
 "US warships spotted near Cuba",
 ];
 const all=[...examples.map(([title])=>title),...rejected];
 const xml="<rss><channel>"+all.map((title,n)=>"<item><title>"+title+"</title><link>https://www.aljazeera.com/news/example-"+n+"</link><pubDate>2026-12-28T01:18:00Z</pubDate><category>World</category></item>").join("")+"</channel></rss>";
 const rows=parseNews(xml,source,now,true);
 const leads=publisherWireItems(rows,now);
 assert.equal(leads.length,examples.length);
 for(const [n,[,label]] of examples.entries()){
  const lead=leads.find(i=>i.url.endsWith("example-"+n));
  assert.ok(lead, label);
  assert.ok(lead.title.startsWith(label+" · "),lead.title);
  assert.equal(lead.status,"Verification Pending");
  assert.equal(lead.date,"2026-12-28T01:18:00.000Z");
  assert.doesNotMatch(lead.title,/\b(?:strikes?|warships?|airstrikes?)\b/i);
 }
});

 test("time-sensitive emergency diplomacy and extreme public fire warnings enter the unverified wire",()=>{
 const rows=[{...row,id:"un-meeting",title:"UN Security Council to hold emergency meeting on Cuba",url:"https://example.test/news/un-cuba"},{...row,id:"fire-warning",title:"Catastrophic fire danger in Victoria and South Australia",url:"https://example.test/news/fire-warning"}];
 assert.equal(publisherWireItems(rows,now).length,2);
 assert.ok(publisherWireItems(rows,now).every(i=>i.status==="Verification Pending"));
 assert.equal(strategicHeadline(rows[0].title)?.title,"Emergency UN meeting scheduled · Cuba");
 });

 test("UKMTO-style commercial tanker strike headlines enter the wire without tactical details",()=>{
 const title="Two tankers struck by projectiles near Oman while transiting Hormuz, UKMTO says";
 const source=mediaFeedSources.find(s=>s.id==="aljazeera");
 const xml="<rss><channel><item><title>"+title+"</title><link>https://www.aljazeera.com/news/hormuz-tankers</link><pubDate>2026-12-28T01:18:00Z</pubDate><category>World</category></item></channel></rss>";
 const rows=publisherWireItems(parseNews(xml,source,now,true),now);
 assert.equal(rows.length,1);assert.match(rows[0].title,/^Commercial vessel strike reported · Oman/);assert.equal(rows[0].status,"Verification Pending");assert.doesNotMatch(rows[0].title,/projectiles|transiting/);
 assert.equal(publisherWireItems([{...row,title:"Navy tanker hit in military exercise"}],now).length,0);
 });

 test("rolling raw wire accepts relevant source reports before significance or corroboration, and fills from older genuine publication times only as needed",()=>{
 const reports=Array.from({length:60},(_,n)=>({...row,id:"raw-"+n,url:"https://example.test/raw/"+n,title:"Foreign minister comments on regional security "+n,published:new Date(now-(n+1)*3600000).toISOString()}));
 const out=publishedIntelWire(now,reports);
 assert.equal(out.length,50);assert.equal(out[0].id,"publisher:raw-0");assert.ok(out.filter(i=>i.id.startsWith("publisher:raw-")).every(i=>i.status==="Verification Pending"));assert.ok(out.every((i,n)=>n===0||Date.parse(out[n-1].date)>=Date.parse(i.date)));
 });
