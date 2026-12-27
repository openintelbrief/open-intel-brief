import test from 'node:test';import assert from 'node:assert/strict';
import {advisoryRelation} from '../lib/advisory-geography.ts';
import {retainedAdvisories} from '../lib/transport-advisories.ts';
import {priorityCountries} from '../lib/priority-countries.ts';
test('Cuba does not inherit a Haiti notice as a Cuban restriction',()=>{const i=retainedAdvisories.find(x=>x.region==='Haiti / Caribbean');assert.equal(advisoryRelation(i,'CU'),'regional');assert.equal(advisoryRelation(i,'HT'),'named');assert.equal(advisoryRelation(i,'AU'),undefined)});
test('priority includes crisis watches even during coverage gaps and sorts heat counts',()=>{const now=Date.parse('2026-12-27T08:00:00Z');const list=priorityCountries([{title:'One',countries:['CU','NZ'],date:'2026-12-27T01:00:00Z'},{title:'Two',countries:['CU'],date:'2026-12-27T02:00:00Z'}],now);assert.equal(list[0].code,'CU');assert.equal(list[0].count,2);for(const code of ['IR','IL','UA','NZ'])assert.ok(list.some(c=>c.code===code));});
