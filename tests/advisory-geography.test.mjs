import test from 'node:test';import assert from 'node:assert/strict';
import {advisoryRelation,advisoryScopeRelation} from '../lib/advisory-geography.ts';
import {retainedAdvisories} from '../lib/transport-advisories.ts';
import {priorityCountries} from '../lib/priority-countries.ts';
test('Cuba does not inherit a Haiti notice as a Cuban restriction',()=>{const i=retainedAdvisories.find(x=>x.region==='Haiti / Caribbean');assert.equal(advisoryRelation(i,'CU'),'regional');assert.equal(advisoryRelation(i,'HT'),'named');assert.equal(advisoryRelation(i,'AU'),undefined)});
test('priority includes crisis watches even during coverage gaps and sorts heat counts',()=>{const now=Date.parse('2026-12-27T08:00:00Z');const list=priorityCountries([{title:'One',countries:['CU','NZ'],date:'2026-12-27T01:00:00Z'},{title:'Two',countries:['CU'],date:'2026-12-27T02:00:00Z'}],now);assert.equal(list[0].code,'CU');assert.equal(list[0].count,2);for(const code of ['IR','IL','UA','NZ'])assert.ok(list.some(c=>c.code===code));});

test("conflict advisory scope includes both named countries and nearby context without implying applicability",()=>{
 const haiti=retainedAdvisories.find(i=>i.region==="Haiti / Caribbean");
 const black=retainedAdvisories.find(i=>i.region==="Black Sea region");
 const ru=retainedAdvisories.find(i=>i.region==="Russia");
 const ua=retainedAdvisories.find(i=>i.region==="Ukraine");
 assert.equal(advisoryScopeRelation(haiti,["CU","US"]),"regional");
 assert.equal(advisoryScopeRelation(haiti,["CU","HT"]),"named");
 assert.equal(advisoryScopeRelation(black,["UA","RU"]),"regional");
 assert.equal(advisoryScopeRelation(ru,["UA","RU"]),"named");
 assert.equal(advisoryScopeRelation(ua,["UA","RU"]),"named");
 assert.equal(advisoryScopeRelation(black,["CU","US"]),undefined);
});
test("all dedicated conflict and legacy topic pages use the shared regional advisory panel",async()=>{
 const {readFileSync}=await import("node:fs");
 const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
 const conflict=read("app/conflicts/[slug]/page.tsx"),topic=read("app/topics/[topic]/page.tsx");
 assert.ok(conflict.includes("<TransportAdvisories codes={c.countries} focusCode={c.code}"));
 assert.ok(topic.includes("<TransportAdvisories codes={conflict.countries} focusCode={conflict.code}"));
 assert.ok(topic.includes("{brief}{advisory}<UkraineMonitor"));
 assert.ok(topic.includes('{brief}{advisory}{slug==="geopolitical"'));
});
