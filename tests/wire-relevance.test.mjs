import {test} from "node:test";
import assert from "node:assert/strict";
import {isRawWireLead,isWireNonEvent} from "../lib/wire-eligibility.ts";

test("irrelevant wildlife, political profiles and keyword-only headlines stay out of the wire",()=>{
 const rejected=[
  ["Sharks make oil rigs home, complicating infrastructure removal plans","Energy"],
  ["All eyes on Jeffrey Siow as Budget 2027 puts his growing political stature in spotlight: Analysts","Economy"],
  ["In pictures: How France's youth movement sparked protests across Europe","Civil stability"],
  ["5 global economic risks in 2027","Economy"],
  ["REPLAY: UN chief urges end to military action in Cuba after US strikes","Military"],
  ["Oil and energy outlook","Energy"],
  ["Budget outlook","Economy"],
 ];
 for(const [title,category] of rejected) assert.equal(isRawWireLead({title,category}),false,title);
 // These are excluded even if previously cached with wireEligible:true.
 for(const [title,category] of rejected.slice(0,5)) assert.equal(isWireNonEvent({title,category}),true,title);
});
test("concrete geopolitical, economic, energy and civilian reports remain eligible without a significance threshold",()=>{
 for(const title of [
  "Government announces annual diplomatic summit",
  "Foreign minister comments on regional security",
  "France, UK make rare break with NATO ally US over Cuba strikes at UN",
  "Agencies release annual asset-size thresholds under Community Reinvestment Act regulations",
  "Russia, Ukraine to exchange 1,400 prisoners of war on Dec 30 to 31",
  "Slovak government office hit by cyberattack, basic services unaffected",
  "Widespread power outages in Victoria",
  "Government issues tsunami warning",
  "Ousted prime minister Sheikh Hasina denied entry into Bangladesh",
  "Central bank cuts interest rates",
  "Budget approved by parliament",
 ]) assert.equal(isRawWireLead({title}),true,title);
});
