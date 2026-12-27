import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const home=readFileSync(new URL("../app/page.tsx",import.meta.url),"utf8");
const map=readFileSync(new URL("../components/WorldMap.tsx",import.meta.url),"utf8");
test("homepage places the world map after key developments and before risk overview",()=>{
 const tags=["<GlobalDevelopments ","<WorldMap ","<WatchRiskOverview ","<Briefing ","<NewsFeed "];
 const indices=tags.map(tag=>home.indexOf(tag));assert.ok(indices.every(i=>i>=0));assert.deepEqual(indices,indices.slice().sort((a,b)=>a-b));assert.equal(home.match(/<WorldMap\s/g)?.length,1);
});
test("native disclosure starts closed and contains supporting map controls and legend, not the map canvas",()=>{
 const opening=map.match(/<details className="disclosure-note map-options"[^>]*>/);assert.ok(opening);assert.doesNotMatch(opening[0],/\bopen\s*(?:=|\s|>)/);
 const start=map.indexOf(opening[0]);assert.ok(map.indexOf('className="map-canvas"')<start);
 for(const marker of ['className="map-tools"','className="zoom-tools"','className="heat-legend"','className="map-bottom"',"Map coverage &amp; sources"])assert.ok(map.indexOf(marker)>start,marker);
 assert.match(map,/optionsRef\.current\.open=true/);
 assert.match(map,/report counts, not threat levels/);
});
