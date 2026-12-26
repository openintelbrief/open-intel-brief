import {test} from "node:test";
import assert from "node:assert/strict";
import {countries,byCode,byNumeric,searchCountries,countryHref} from "../lib/countries.ts";
import {parseSeries} from "../lib/indicators.ts";
test("195 unique countries and ISO numeric keys",()=>{
 assert.equal(countries.length,195);assert.equal(new Set(countries.map(c=>c.code)).size,195);assert.equal(new Set(countries.map(c=>c.numeric)).size,195);
 assert.equal(byNumeric(36).code,"AU");assert.equal(byCode("va").name,"Vatican City");assert.equal(byCode("ps").name,"Palestine");assert.equal(countryHref("AU"),"/countries/au");
});
test("search aliases and region filters",()=>{assert.equal(searchCountries("USA")[0].code,"US");assert.equal(searchCountries("ivory coast")[0].code,"CI");assert.equal(searchCountries("","Oceania").length,14);assert.equal(searchCountries("Australia","Europe").length,0);});
test("no invented data and sort by observation year",()=>{const s=parseSeries("x",[{},[{date:"2024",value:0},{date:"2023",value:5,obs_status:"F"},{date:"2025",value:null}]]);assert.deepEqual(s.points,[{year:2023,value:5,status:"F"},{year:2024,value:0,status:""}]);assert.equal(parseSeries("x",[{},[]]).state,"no-data");assert.equal(parseSeries("x",{}).state,"error");});
