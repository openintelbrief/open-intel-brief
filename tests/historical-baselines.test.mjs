import {test} from "node:test";
import assert from "node:assert/strict";
import {nationalBaselineEvidence} from "../lib/national-baseline.ts";
import {calculateAlert,getAlertEvidence} from "../lib/alert.ts";
import {ituCyberTiers} from "../lib/itu-cyber-tiers.ts";
import {strategicHeadline} from "../lib/feed-parsers.ts";
const now=Date.parse("2026-12-27T00:00:00Z");
test("dated political stability and preparedness distinguish AU and AF without counting missing data",()=>{
 const evidence=nationalBaselineEvidence();const wgi=evidence.filter(e=>e.id.startsWith("wgi-pv-"));
 assert.ok(wgi.length>=190);assert.equal(wgi.find(e=>e.countries[0]==="AU").level,1);assert.equal(wgi.find(e=>e.countries[0]==="AF").level,3);
 assert.equal(ituCyberTiers.AU,1);assert.equal(ituCyberTiers.AF,5);assert.equal(ituCyberTiers.IR,3);
 assert.ok(evidence.every(e=>e.baseline&&e.level<=3&&e.reviewed));
 const au=calculateAlert(getAlertEvidence(),now,"AU");const af=calculateAlert(getAlertEvidence(),now,"AF");
 assert.equal(au.domains.find(d=>d.id==="civil").score,1);assert.equal(af.domains.find(d=>d.id==="civil").score,3);
 assert.equal(calculateAlert(evidence,now).coverage,0);
 const future=calculateAlert(evidence,Date.parse("2027-01-01T00:00:00Z"),"AU");assert.equal(future.domains.find(d=>d.id==="cyber").score,1);
});
test("maritime policy classification excludes operational reports",()=>{
 const p=strategicHeadline("Italy navy procurement contract for shipbuilding programme");
 assert.equal(p?.maritimePolicy,true);
 assert.notEqual(strategicHeadline("US navy carrier deployment and procurement contract")?.maritimePolicy,true);
 assert.notEqual(strategicHeadline("US warships spotted near Cuba")?.maritimePolicy,true);
});

test("maritime security reports remain strategic and exclude vessel sightings",()=>{
 assert.equal(strategicHeadline("Australia warns of maritime security risks to trade")?.maritimeSecurity,true);
 assert.notEqual(strategicHeadline("US warships spotted near Cuba amid maritime security tensions")?.maritimeSecurity,true);
 assert.notEqual(strategicHeadline("Australia naval deployment in response to maritime security risks")?.maritimeSecurity,true);
});
