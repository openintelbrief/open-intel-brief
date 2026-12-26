import {test} from "node:test";
import assert from "node:assert/strict";
import {countries} from "../lib/countries.ts";
import {countryMarker,regionMarker,headlineMarkers,globeXY} from "../lib/location-markers.ts";
test("all 195 countries have a valid geographic point inside the wire globe",()=>{
 for(const c of countries){const p=countryMarker(c.code);assert.ok(p,c.code);const [x,y]=globeXY(p.lon,p.lat);assert.ok(((x-24)/21)**2+((y-14)/11)**2<=1.00000001,c.code);}
 assert.equal(countryMarker("unknown"),undefined);
 const [a,b]=globeXY(134,-25);assert.ok(a>24&&b>14);const [x,y]=globeXY(-98,40);assert.ok(x<24&&y<14);
});
test("headline markers avoid ambiguous words and nongeographic sources, deduplicate mentions",()=>{
 const labels=(s)=>headlineMarkers(s).map(p=>p.label);
 assert.deepEqual(labels("Russia–Ukraine diplomacy"),["Russia","Ukraine"]);
 assert.deepEqual(labels("Australian fuel supplies in Australia"),["Australia"]);
 assert.deepEqual(labels("UK statement in support of Finland"),["United Kingdom","Finland"]);
 assert.deepEqual(labels("Send us your thoughts"),[]);
 assert.deepEqual(labels("Talks in South Sudan"),["South Sudan"]);
 assert.deepEqual(labels("Shipping in the Indian Ocean"),["Indian Ocean"]);
 assert.deepEqual(labels("Strait of Hormuz oil trade"),["Strait of Hormuz (regional reference)"]);
 assert.deepEqual(headlineMarkers("New regulations","Europe",false),[]);
 assert.equal(headlineMarkers("New regulations","Europe",true)[0].kind,"region");assert.ok(regionMarker("Oceania"));
});
