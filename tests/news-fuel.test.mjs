import test from "node:test";
import assert from "node:assert/strict";
import {parseNews,feedSources,dedupeNews,parseKev} from "../lib/feed-parsers.ts";
import {parseAustralianFuel,parseEia,overlayLive} from "../lib/fuel-parsers.ts";
const now=Date.parse("2026-12-26T09:00:00Z");
test("source RSS requires trustworthy links and dates; deduplicates and excludes violent incident details",()=>{
 const source=feedSources[0];
 const entry=(title,link,date="Fri, 25 Dec 2026 12:00:00 GMT")=>'<item><title>'+title+'</title><link>'+link+'</link><pubDate>'+date+'</pubDate></item>';
 const xml='<rss><channel>'+entry('Ukraine diplomacy &amp; humanitarian talks','https://news.un.org/a')+entry('Foreign discussions','https://un.example.com/a')+entry('Ukraine missile attack','https://news.un.org/b')+entry('Old report','https://news.un.org/c','Fri, 01 Jan 2021 12:00:00 GMT')+'</channel></rss>';
 const parsed=parseNews(xml,source,now);assert.equal(parsed.length,1);assert.equal(parsed[0].title,"Ukraine diplomacy & humanitarian talks");assert.equal(dedupeNews([...parsed,...parsed]).length,1);
 assert.throws(()=>parseNews("<html>Unavailable</html>",source,now));
});
test("Atom supports alternate links with published dates",()=>{
 const src=feedSources.find(s=>s.id==="uk");
 const xml='<feed><entry><title>Trade agreement announced</title><link rel="alternate" href="https://www.gov.uk/news/trade-agreement"/><updated>2026-12-25T10:00:00Z</updated></entry></feed>';
 assert.equal(parseNews(xml,src,now).length,1);
});
test("KEV aggregates catalogue entries without exposing technical details",()=>{
 const data={dateReleased:"2026-12-23T05:00:00Z",count:2,vulnerabilities:[{dateAdded:"2026-12-23"},{dateAdded:"2026-12-23"}]};
 const result=parseKev(data,now);assert.equal(result.count,2);assert.equal(result.added30,2);assert.equal(result.recent[0].value,2);assert.throws(()=>parseKev({...data,count:99},now));
});
const table=rows=>'<table>'+rows.map(row=>'<tr>'+row.map(c=>'<td>'+c+'</td>').join('')+'</tr>').join('')+'</table>';
test("Australian fuel parser reads aggregate stockout categories and preserves explicit zero",()=>{
 const html=table([["Days of fuel reserves held under MSO","15 December 2026"],["Petrol","41"],["Diesel","33"],["Jet fuel","30"]])+table([["Retail prices 16 December 2026","Petrol","Diesel"],["5 largest cities","$1.92 (0%)","$2.39 (-1%)"]])+'<p>Number of service stations out of stock of fuel at the end of the day as at 18 December 2026</p>'+table([["","Unleaded only out (all grades)","Diesel only out","Both diesel and petrol out"],["Australia (8,167 sites)","21 (-4)","56 (+6)","0 (no change)"]]);
 const m=parseAustralianFuel(html);assert.equal(m.length,7);assert.equal(m.find(m=>m.id==="stations").points[0].value,77);assert.equal(m.find(m=>m.id==="stations-both").points[0].value,0);assert.throws(()=>parseAustralianFuel(html.replace("15 December 2026","unknown")));
});
test("EIA parser only reads requested series and checks observations; snapshot dates never regress",()=>{
 const html='<th class="Series5">12/11/26</th><th class="Series5">12/18/26</th><tr class="DataRow"><td class="DataB">263,108</td><td class="Current2">259,447</td><a href="?s=WCSSTUS1&f=W">history</a></tr>';
 const current=parseEia(html,"stocks");assert.equal(current.points.at(-1).value,259.447);
 const old={...current,mode:"snapshot",points:[{period:"2026-12-19",value:260}]};assert.equal(overlayLive([old],[current])[0].mode,"snapshot");assert.throws(()=>parseEia(html,"price"));
});
import {convertAnnual,moneyCompact,currencyByCode} from "../lib/currencies.ts";
import {parseRefugees} from "../lib/unhcr.ts";
test("GDP currency conversions apply matching annual rates, never use a different year or missing data",()=>{
 const g={id:"GDP",state:"available",points:[{year:2024,value:100,status:""},{year:2025,value:200,status:""}]};
 const result=convertAnnual(g,[{year:2024,value:1.5,status:""}]);assert.equal(result.points.length,1);assert.equal(result.points[0].value,150);assert.equal(currencyByCode("aud").id,"AUD");assert.equal(moneyCompact(1500000000,"AUD"),"AUD 1.5B");
});
test("UNHCR sums aggregate refugee populations only and rejects incomplete page sets",()=>{
 const origin="UKR",d={maxPages:1,items:[{year:2025,coo_iso:origin,coa_iso:"POL",refugees:10},{year:2025,coo_iso:origin,coa_iso:"DEU",refugees:"20"}]};
 assert.equal(parseRefugees(d,origin)[0].value,30);assert.throws(()=>parseRefugees({...d,maxPages:2},origin));assert.throws(()=>parseRefugees({...d,items:[...d.items,d.items[0]]},origin));
});
