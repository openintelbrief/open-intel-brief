import test from "node:test";
import assert from "node:assert/strict";
import {hasOibAssessment} from "../lib/oib-assessment.ts";
test("completion requires a reviewed substantive OIB judgement, not a generic or pending lead",()=>{
 const why="OIB assesses that civilian service disruption will PROBABLY persist.";
 assert.equal(hasOibAssessment({reviewed:true,why}),true);
 assert.equal(hasOibAssessment({status:"Verified",why}),true);
 assert.equal(hasOibAssessment({status:"Source-reported",why}),true);
 assert.equal(hasOibAssessment({reviewed:false,why}),false);
 assert.equal(hasOibAssessment({status:"Verification Pending",why}),false);
 assert.equal(hasOibAssessment({reviewed:true,title:"Verification Pending — report",why}),false);
 assert.equal(hasOibAssessment({reviewed:true,confidence:"Verification Pending",why}),false);
 assert.equal(hasOibAssessment({reviewed:true,why:"Why it matters."}),false);
 assert.equal(hasOibAssessment({reviewed:true,why:"OIB assesses "}),false);
 assert.equal(hasOibAssessment({reviewed:true}),false);
});
