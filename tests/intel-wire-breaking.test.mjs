import {test} from "node:test";
import assert from "node:assert/strict";
import {publishedIntelWire,publisherWireItems} from "../lib/intel-wire.ts";
import {strategicHeadline} from "../lib/feed-parsers.ts";
import {selectGlobalDevelopments} from "../lib/editorial-priority.ts";
import {editorialBriefs} from "../lib/brief.ts";
const now=Date.parse("2026-12-28T01:20:00Z");
const row={id:"example",title:"Sudan recalls ambassador amid diplomatic tensions",url:"https://example.test/news/1",published:"2026-12-28T01:18:00Z",source:"Publisher",sourceType:"media",dateType:"published",region:"Africa",category:"Geopolitics",countries:["SD"]};
test("fresh breaking publisher leads are shown only as pending, with original dates",()=>{
 const old={...row,id:"old",published:"2026-12-27T12:00:00Z"},indexed={...row,id:"indexed",dateType:"indexed"},sports={...row,id:"sport",title:"Celebrity gossip about ambassador"};
 const entries=publisherWireItems([row,old,indexed,sports],now);assert.equal(entries.length,1);assert.equal(entries[0].status,"Verification Pending");assert.equal(entries[0].date,row.published);
 const wire=publishedIntelWire(now,[row]);assert.equal(wire[0].id,"publisher:example");assert.ok(wire.some(i=>i.id==="lb-beirut-fire-20261228"));assert.ok(!selectGlobalDevelopments(editorialBriefs,now).some(i=>i.id==="lb-beirut-fire-20261228"));
});
test("explosion reports retain broad geographical context but not cause claims or tactical details",()=>{
 const signal=strategicHeadline("Explosions rock Beirut amid disputed claims of strikes");assert.ok(signal?.strategic);assert.deepEqual(signal.countries,["LB"]);assert.equal(signal.title,"Explosions reported · Lebanon; cause unconfirmed");
});

test("rolling liveblogs are not treated as discrete recent articles, duplicate election headlines are grouped",()=>{const a={...row,id:"e1",title:"Serbia presidential election results announced",url:"https://example.test/news/e1"},b={...a,id:"e2",title:"Serbian presidential election winner declared",url:"https://example.test/news/e2"},blog={...row,id:"blog",url:"https://example.test/liveblog/today"};assert.equal(publisherWireItems([blog],now).length,0);assert.equal(publishedIntelWire(now,[a,b]).filter(i=>i.title.includes("presidential election")).length,1);assert.equal(strategicHeadline("Explosion reported in Beirut").category,"Civil stability");});