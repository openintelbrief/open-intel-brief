import {test} from "node:test";
import assert from "node:assert/strict";
import {wireMapTargets,wireMapFeedTargets} from "../lib/wire-map.ts";
import {selectIntelWire,publisherWireItems} from "../lib/intel-wire.ts";
import {readFileSync} from "node:fs";
const item=(title,countries,conflictRelated=false,summary="")=>({title,countries,conflictRelated,summary});
test("active headline uses broad country codes and matches specific overlapping conflict watches",()=>{
 assert.deepEqual(wireMapTargets(item("Tanker hit near Hormuz",["OM","IR","SA"])),{countryCodes:["OM","IR","SA"],conflictSlugs:["iran-hormuz"]});
 assert.deepEqual(wireMapTargets(item("Sudan–Ethiopia border tensions",["SD","ET"],true)).conflictSlugs,["sudan-ethiopia"]);
 assert.deepEqual(wireMapTargets(item("South Sudan communal violence",["SS"])).conflictSlugs,[]);
 assert.deepEqual(wireMapTargets(item("Israel–Lebanon hostilities",["IL","LB"],true)).conflictSlugs,[]);
 assert.deepEqual(wireMapTargets(item("Gaza ceasefire",["PS","IL"],true)).conflictSlugs,["gaza"]);
 assert.deepEqual(wireMapTargets(item("US–Cuba tensions",["CU","US"],true)),{countryCodes:["CU","US"],conflictSlugs:["cuba-us"]});
 assert.deepEqual(wireMapTargets(item("Cuba fuel shortage",["CU"])).conflictSlugs,[]);
 assert.deepEqual(wireMapTargets(item("Russian fuel prices",["RU"])).conflictSlugs,[]);
});
test("headline fallback covers old wire responses without inventing locations or treating South Sudan as Sudan",()=>{
 assert.deepEqual(wireMapTargets(item("Explosions reported in Beirut",undefined)),{countryCodes:["LB"],conflictSlugs:[]});
 assert.deepEqual(wireMapTargets(item("South Sudan communal violence",undefined)).countryCodes,["SS"]);
 assert.deepEqual(wireMapTargets(item("Strait of Hormuz disruption",undefined)).conflictSlugs,["iran-hormuz"]);
 assert.deepEqual(wireMapTargets(item("Global energy demand increases",undefined)),{countryCodes:[],conflictSlugs:[]});
 assert.deepEqual(wireMapTargets(null),{countryCodes:[],conflictSlugs:[]});
});
test("editorial and pending publisher wire payloads carry broad country geography",()=>{
 const now=Date.parse("2026-12-28T08:00:00Z"),date="2026-12-28T07:00:00Z";
 const reviewed={id:"r",title:"Gaza ceasefire talks",summary:"Talks continue.",why:"Civilians",watch:"Diplomacy",confidence:"Source-reported",date,countries:["PS","IL"],topic:"Geopolitics",source:"Example",url:"https://example.test/r",reviewed:true,significance:"high",evidenceConfidence:"high"};
 assert.deepEqual(selectIntelWire([reviewed],now)[0].countries,["PS","IL"]);
 const lead={id:"p",title:"Explosions reported in Beirut",url:"https://example.test/p",published:date,source:"Example",region:"Middle East",category:"Civil stability",sourceType:"media",dateType:"published",countries:["LB"]};
 const pending=publisherWireItems([lead],now)[0];assert.equal(pending.status,"Verification Pending");assert.deepEqual(pending.countries,["LB"]);
});
test("map uses the current set across carousel rotation and drops removed reports",()=>{
 const cuba=item("US–Cuba tensions",["CU","US"],true),yemen=item("Yemen hostilities",["YE"],true);
 const belgium=item("Belgium cyber incident",["BE"]),repeat=item("Cuba fuel pressure",["CU"]);
 assert.deepEqual(wireMapFeedTargets([cuba,yemen,belgium,repeat]),{countryCodes:["BE","CU"],conflictSlugs:["cuba-us","yemen"]});
 assert.deepEqual(wireMapFeedTargets([yemen,belgium]),{countryCodes:["BE"],conflictSlugs:["yemen"]});
 assert.deepEqual(wireMapFeedTargets([]),{countryCodes:[],conflictSlugs:[]});
});
test("wire publishes the feed; map pulses the plus only and respects reduced motion",()=>{
 const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
 const page=read("app/page.tsx"),wire=read("components/IntelWire.tsx"),map=read("components/WorldMap.tsx"),css=read("app/globals.css");
 assert.ok(page.includes("<WireMapProvider initialItems={wire}>"));
 assert.ok(wire.includes("publishWireItems?.(items)"));
 assert.ok(map.includes("wireMapFeedTargets(wireItems)"));
 assert.ok(map.includes("fill:color(heat[c.code]??0)"));
 assert.ok(map.includes('className={wireConflicts.has(c.slug)?"map-wire-plus":undefined}'));
 assert.ok(!map.includes("map-wire-caption")&&!map.includes("map-wire-zone"));
 assert.ok(css.includes("@media(prefers-reduced-motion:reduce){.map-wire-outline,.map-wire-plus{animation:none"));
});
