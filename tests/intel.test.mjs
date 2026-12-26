import test from "node:test";
import assert from "node:assert/strict";
import {gaps,mergeMetrics,wbMetric,wbMetrics,domains} from "../lib/intel.ts";
import {nationalSnapshots,hormuz} from "../lib/intel-snapshots.ts";
test("missing values are never substituted with zero; explicit zero remains a valid observation",()=>{
 for(const m of gaps("NZ")){assert.equal(m.state,"unavailable");assert.equal(m.points.length,0);}
 const m=wbMetric(wbMetrics[0],"NZ",[{period:"2024",value:0}]);
 assert.equal(m.state,"reported");assert.equal(m.points[0].value,0);
 assert.equal(wbMetric(wbMetrics[0],"NZ",[],true).state,"error");
});
test("snapshots override the gap once and retain source provenance",()=>{
 for(const [code,items] of Object.entries(nationalSnapshots)){
  const merged=mergeMetrics(gaps(code),items);
  assert.equal(new Set(merged.map(m=>m.id)).size,merged.length);
  for(const m of items){assert.ok(m.href.startsWith("https://"));assert.ok(m.points.length);assert.equal(m.mode,"snapshot");assert.ok(domains.some(d=>d.id===m.domain));}
 }
 assert.equal(nationalSnapshots.AU.find(m=>m.id==="stations").points.at(-1).value,139);
 assert.equal(hormuz.points.at(-1).period,"1H 2025");
});
