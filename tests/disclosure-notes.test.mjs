import {readFileSync} from "node:fs";
import assert from "node:assert/strict";
import {test} from "node:test";
const component=(name)=>readFileSync(new URL("../components/"+name+".tsx",import.meta.url),"utf8");
test("long dashboard coverage notes use closed, labelled native disclosures",()=>{
 for(const name of ["WorldMap","NewsFeed","TransportAdvisories","AdvisoryMap","IncidentDesk","CountryIntelDashboard","NavalHistoryMap","NavalRegister"]){
  const source=component(name);
  assert.match(source,/<details className="disclosure-note"><summary>[^<]+<\/summary>/,name);
  assert.doesNotMatch(source,/<details[^>]*className="disclosure-note"[^>]*\bopen\b/,name);
 }
});
test("critical context remains outside collapsed methodology",()=>{
 assert.match(component("WorldMap"),/<small>Matched reports, not threat levels\.<\/small>/);
 assert.match(component("NewsFeed"),/source feeds responding · Checked .*?<\/p><details className="disclosure-note">/);
 assert.match(component("TransportAdvisories"),/<p className="source-note">Official references only · not for flight planning or navigation\.<\/p>/);
 assert.match(component("TransportAdvisories"),/<p className="source-note disclosure-status">[^<]+Missing coverage is not an all-clear\.<\/p>/);
 assert.match(component("IncidentDesk"),/Automatic sources unavailable · dated reports retained/);
});
