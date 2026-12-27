import {test} from "node:test";
import assert from "node:assert/strict";
import {navigation,navigationFor,sectionTabs} from "../lib/navigation.ts";
import {countries,countryHref} from "../lib/countries.ts";
import {conflicts} from "../lib/conflicts.ts";
import {newsMatchesScope} from "../lib/news-relevance.ts";
import {scopeBrief,combineBriefs} from "../lib/brief.ts";
import {reviewedIncidents} from "../lib/incident-snapshots.ts";
test("six primary destinations and every established specialist route retained",()=>{
 assert.equal(navigation.length,6);
 for(const path of ["/compare","/topics/geopolitical","/topics/military","/advisories","/naval","/topics/energy","/incidents","/archive","/topics/cyber","/topics/stability","/topics/economy"])assert.ok(navigationFor(path),path);
 for(const country of countries){assert.equal(navigationFor(countryHref(country.code))?.id,"countries");assert.equal(sectionTabs(countryHref(country.code)).length,0);}
 for(const conflict of conflicts)assert.equal(navigationFor(conflict.href)?.id,"security");
 assert.ok(sectionTabs("/naval").some(t=>t.href==="/advisories"));
 assert.ok(sectionTabs("/topics/stability").some(t=>t.href==="/topics/cyber"));
});
test("security combines diplomatic and defence coverage without broadening unrelated news",()=>{
 const geo={title:"Foreign ministers hold diplomatic talks"};
 const mil={title:"Armed conflict continues"};
 const both={title:"Military peace talks resume"};
 const cyber={title:"Company reports ransomware"};
 for(const item of [geo,mil,both])assert.equal(newsMatchesScope(item,"security"),true);
 assert.equal(newsMatchesScope(cyber,"security"),false);
 const rows=combineBriefs([],reviewedIncidents,Date.parse("2026-12-27T06:00:00Z"));
 const security=scopeBrief(rows,undefined,"security");
 const expected=new Set([...scopeBrief(rows,undefined,"geopolitical"),...scopeBrief(rows,undefined,"military")].map(r=>r.id));
 assert.deepEqual(new Set(security.map(r=>r.id)),expected);
 assert.equal(security.length,new Set(security.map(r=>r.id)).size);
});
