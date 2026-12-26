import {test} from "node:test";
import assert from "node:assert/strict";
import {warningView} from "../lib/warning-freshness.ts";
const now=Date.parse("2026-12-26T20:00:00Z");
const item={id:"x",country:"AU",source:"Official",url:"https://example.org",kind:"official",severity:"Severe",event:"Flood",expires:new Date(now+60000).toISOString(),issued:new Date(now-600000).toISOString()};
const snap=(minutes,ok=true,items=[item])=>({checkedAt:new Date(now-minutes*60000).toISOString(),items,sources:[{id:"test",country:"AU",ok}]});
test("only fresh successful warning checks can show current warnings",()=>{
 assert.equal(warningView(snap(2),null,false,now).items.length,1);
 for(const view of [warningView(snap(6),null,false,now),warningView(snap(2),null,true,now),warningView(snap(1,false),snap(3),false,now)]){
  assert.equal(view.current,false);assert.equal(view.items.length,0);assert.equal(view.previous.length,1);
 }
});
test("expired, very old and unrelated warnings are never retained as active or previous",()=>{
 assert.equal(warningView(snap(16),null,true,now).previous.length,0);
 assert.equal(warningView(snap(2),null,true,now+120000).previous.length,0);
 assert.equal(warningView(snap(2),null,false,now,"NZ").current,false);
 assert.equal(warningView(snap(2),null,false,now,"NZ").previous.length,0);
});
