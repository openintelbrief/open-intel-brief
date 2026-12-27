import test from "node:test";
import assert from "node:assert/strict";
import {calculateAlert,getAlertEvidence} from "../lib/alert.ts";
import {countries} from "../lib/countries.ts";
import {riskAxes,riskPointsFromDomains} from "../lib/comparison-axes.ts";
import {radarXY,nationalRadarGeometry} from "../lib/country-radar.ts";
const now=Date.parse("2026-12-27T03:30:00Z");
const point=(value,baseline=false)=>({value,baseline,source:"fixture",url:"https://example.test",period:"2026",reason:"fixture"});
test("each country's risk profile has six consistent domain positions, with no fabricated missing observations",()=>{
 const evidence=getAlertEvidence();
 for(const c of countries){
  const domains=calculateAlert(evidence,now,c.code).domains,points=riskPointsFromDomains(domains);
  assert.equal(points.length,6);
  for(let i=0;i<6;i++){
   const domain=domains.find(d=>d.id===riskAxes[i].id);
   assert.equal(points[i]?.value??null,domain.score);
   if(points[i]){assert.equal(points[i].baseline,domain.baselineOnly);assert.equal(points[i].url,domain.evidence[0].url);}
  }
 }
});
test("radar does not place unknown observations at zero or draw lines across missing axes",()=>{
 const r=nationalRadarGeometry([point(3),point(2,true),null,point(1),null,point(3)]);
 assert.equal(r.polygon,null);
 assert.equal(r.points[2],null);assert.equal(r.points[4],null);
 assert.deepEqual(r.segments.map(s=>[s.a.index,s.b.index,s.baseline]),[[0,1,true],[5,0,false]]);
 assert.deepEqual(nationalRadarGeometry([]).segments,[]);
 assert.equal(nationalRadarGeometry([point(0)]).points[0],null);
});
test("complete profile fills the polygon and uses the full 1–5 scale",()=>{
 const r=nationalRadarGeometry(Array.from({length:6},(_,i)=>point(i===0?5:1,i===2)));
 assert.ok(r.polygon);assert.equal(r.segments.length,6);
 assert.equal(r.points[0].y,30);
 assert.deepEqual({x:r.points[0].x,y:r.points[0].y},radarXY(0,5));
 assert.equal(r.segments.filter(s=>s.baseline).length,2);
});
