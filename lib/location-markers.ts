import {countries,byCode} from "./countries.ts";
import {countryPoints} from "./country-points.ts";
export type LocationMarker={label:string;lon:number;lat:number;kind:"country"|"region"|"reference"};
export const regionPoints:Record<string,[number,number]>={"Africa":[20,3],"Asia":[90,35],"Asia-Pacific":[115,12],"Europe":[20,51],"North America":[-100,42],"South America":[-60,-15],"Americas":[-85,8],"Oceania":[145,-23],"Middle East":[44,29],"Indian Ocean":[79,-14],"Indo-Pacific":[115,0],"South China Sea":[114,13],"Latin America":[-70,-6]};
export function countryMarker(code:string):LocationMarker|undefined{
 const c=byCode(code),p=countryPoints[code.toUpperCase()];return c&&p?{label:c.name,lon:p[0],lat:p[1],kind:"country"}:undefined;
}
export function regionMarker(region:string):LocationMarker|undefined{
 const p=regionPoints[region];return p?{label:region,lon:p[0],lat:p[1],kind:"region"}:undefined;
}
export const hormuzMarker:LocationMarker={label:"Strait of Hormuz (regional reference)",lon:56.3,lat:26.5,kind:"reference"};
// Cylindrical-longitude, sinusoidal-latitude wire globe; the wire grid and dots share this projection.
export function globeXY(lon:number,lat:number):[number,number]{
 const angle=Math.max(-90,Math.min(90,lat))*Math.PI/180;
 return [24+21*(Math.max(-180,Math.min(180,lon))/180)*Math.cos(angle),14-11*Math.sin(angle)];
}
const aliases:Record<string,string[]>={
 US:["United States of America","United States","U.S.","USA","American"],GB:["United Kingdom","U.K.","Britain","British"],AU:["Australian","Canberra"],NZ:["New Zealand","Kiwi"],CN:["China","Chinese"],RU:["Russia","Russian Federation","Russian"],UA:["Ukraine","Ukrainian","Kyiv","Kiev"],IR:["Iran","Iranian","Tehran"],IL:["Israel","Israeli"],PS:["Palestine","Palestinian","Gaza","West Bank"],SA:["Saudi Arabia","Saudi"],AE:["United Arab Emirates","Emirati","UAE"],KR:["South Korea","South Korean","Republic of Korea"],KP:["North Korea","North Korean","DPRK"],JP:["Japan","Japanese"],IN:["India","Indian"],PK:["Pakistan","Pakistani"],AF:["Afghanistan","Afghan"],DE:["Germany","German"],FR:["France","French"],IT:["Italy","Italian"],ES:["Spain","Spanish"],PL:["Poland","Polish"],CA:["Canada","Canadian"],MX:["Mexico","Mexican"],BR:["Brazil","Brazilian"],AR:["Argentina","Argentine"],VE:["Venezuela","Venezuelan"],CO:["Colombia","Colombian"],CL:["Chile","Chilean"],PE:["Peru","Peruvian"],HT:["Haiti","Haitian"],CU:["Cuba","Cuban"],SD:["Sudan","Sudanese","Khartoum"],SS:["South Sudan","South Sudanese"],SO:["Somalia","Somali"],ET:["Ethiopia","Ethiopian","Addis Ababa"],EG:["Egypt","Egyptian"],ZA:["South Africa","South African"],NG:["Nigeria","Nigerian"],KE:["Kenya","Kenyan"],UG:["Uganda","Ugandan"],TZ:["Tanzania","Tanzanian"],CD:["Democratic Republic of the Congo","DR Congo","DRC"],CG:["Republic of the Congo"],YE:["Yemen","Yemeni","Sanaa","Sana’a"],SY:["Syria","Syrian"],IQ:["Iraq","Iraqi"],LB:["Lebanon","Lebanese","Beirut"],TR:["Türkiye","Turkish"],TH:["Thailand","Thai"],MM:["Myanmar","Burmese"],VN:["Vietnam","Vietnamese"],ID:["Indonesia","Indonesian"],PH:["Philippines","Filipino"],BD:["Bangladesh","Bangladeshi","Dhaka"],LK:["Sri Lanka","Sri Lankan"],TW:["Taiwan","Taiwanese"],FI:["Finland","Finnish"],SE:["Sweden","Swedish"],NO:["Norway","Norwegian"],DK:["Denmark","Danish"],NL:["Netherlands","Dutch"],BE:["Belgium","Belgian"],CH:["Switzerland","Swiss"],AT:["Austria","Austrian"],CZ:["Czechia","Czech Republic","Czech"],GR:["Greece","Greek"],RO:["Romania","Romanian"],RS:["Serbia","Serbian"],HU:["Hungary","Hungarian"],PT:["Portugal","Portuguese"],BY:["Belarus","Belarusian"],MD:["Moldova","Moldovan"],GE:["Georgian Republic"],JO:["Jordanian"],TD:["Chadian"]
};
const ambiguous=new Set(["GE","JO","TD","CG","CD"]); // names can be a US state, person, or shared geography
const esc=(s:string)=>s.replace(/[.*+?^$()|[\]\\]/g,"\\$&");
const terms=countries.flatMap(c=>[...(ambiguous.has(c.code)?[]:[c.name]),...(aliases[c.code]??[])].map(term=>({code:c.code,term}))).sort((a,b)=>b.term.length-a.term.length);
const matchers=terms.map(t=>({...t,re:new RegExp("(?<![\\p{L}\\p{N}])"+esc(t.term)+"(?![\\p{L}\\p{N}])","giu")}));
export function headlineMarkers(headline:string,region?:string,regionalPublisher=false):LocationMarker[]{
 const hits:{start:number;end:number;code:string}[]=[];
 const broad=[...headline.matchAll(/\b(?:North American|South American|Latin American|Indian Ocean|South China Sea)\b/gi)].map(m=>({start:m.index??0,end:(m.index??0)+m[0].length,label:m[0]}));
 for(const {code,re} of matchers){for(const m of headline.matchAll(re)){const start=m.index??0,end=start+m[0].length;if(!broad.some(h=>start<h.end&&end>h.start)&&!hits.some(h=>start<h.end&&end>h.start))hits.push({start,end,code});}}
 // Short abbreviations are case-sensitive to avoid "us" / "uk" false matches.
 for(const [re,code] of [[/\bUS\b/g,"US"],[/\bUK\b/g,"GB"]] as const){for(const m of headline.matchAll(re)){const start=m.index??0;if(!hits.some(h=>start<h.end&&start+m[0].length>h.start))hits.push({start,end:start+m[0].length,code});}}
 const found=[...new Set(hits.sort((a,b)=>a.start-b.start).map(h=>h.code))].map(countryMarker).filter((p):p is LocationMarker=>!!p);
 if(/\b(?:Strait of )?Hormuz\b/i.test(headline))found.push(hormuzMarker);
 if(found.length)return found;
 const named=Object.keys(regionPoints).sort((a,b)=>b.length-a.length).find(r=>new RegExp("(?<![\\p{L}])"+esc(r)+"(?![\\p{L}])","iu").test(headline));
 const broader=broad[0]?.label.toLowerCase();const broadRegion=broader==="north american"?"North America":broader==="south american"?"South America":broader==="latin american"?"Latin America":undefined;
 const r=named??broadRegion??(/\b(?:European Union|EU)\b/.test(headline)?"Europe":undefined)??(regionalPublisher?region:undefined);
 const marker=r?regionMarker(r):undefined;return marker?[marker]:[];
}
