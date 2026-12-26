import {test} from "node:test";
import assert from "node:assert/strict";
import {parseMediaNews,parseMediaGkg,mediaIndexUrl} from "../lib/media-news.ts";
import {sourceTypeForUrl,mediaPublishers} from "../lib/source-types.ts";
import {newsMatchesScope} from "../lib/news-relevance.ts";
const now=Date.parse("2026-12-26T10:00:00Z");
test("Curated media index validates direct publisher URLs, dates, relevance, and preserves indexed provenance",()=>{
 const a=(title,url,seendate="20261226T080000Z")=>({title,url,seendate});
 const rows=parseMediaNews({articles:[
 a("Australia announces new energy policy","https://www.reuters.com/a"),
 a("Australia announces new energy policy","https://apnews.com/a"),
 a("China announces regional talks","https://www.bbc.com/b"),
 a("China announces regional talks","https://www.bbc.com/b"),
 a("Military expenditure outlook published","https://www.channelnewsasia.com/c"),
 a("Australia fuel shortage update","https://reuters.com.evil.test/d"),
 a("Grocery shortage report","https://www.reuters.com/e","20261101T000000Z"),
 a("Football results","https://www.reuters.com/f"),
 a("Ukraine missile attack","https://www.reuters.com/g"),
 a("UN humanitarian crisis update","https://news.un.org/h")
 ]},now);
 assert.equal(rows.length,4);
 assert.ok(rows.some(r=>r.strategic&&r.countries.includes("UA")&&!r.title.includes("missile")));
 assert.ok(rows.every(r=>r.sourceType==="media"&&r.dateType==="indexed"));
 assert.deepEqual(rows[0].countries,["AU"]);
 assert.ok(newsMatchesScope(rows.find(r=>r.source==="BBC News"),"geopolitical"));
 assert.ok(!newsMatchesScope(rows.find(r=>r.source==="BBC News"),"military"));
 assert.throws(()=>parseMediaNews({},now));
 assert.ok(Object.keys(mediaPublishers).length>=35);
 assert.ok(new URL(mediaIndexUrl).searchParams.get("query").includes("domain:reuters.com"));
});
test("Media and official labels distinguish newsrooms from primary sources",()=>{
 assert.equal(sourceTypeForUrl("https://www.abc.net.au/a"),"media");
 assert.equal(sourceTypeForUrl("https://www.bbc.co.uk/a"),"media");
 assert.equal(sourceTypeForUrl("https://news.un.org/a"),"official");
 assert.equal(sourceTypeForUrl("https://www.rba.gov.au/a"),"official");
 assert.equal(sourceTypeForUrl("https://www.woolworthsgroup.com.au/a"),"direct");
 assert.equal(sourceTypeForUrl("https://reuters.com.fake.test/a"),"other");
 const f=Array(27).fill("");f[1]="20261226090000";f[4]="https://www.reuters.com/a";f[26]="<PAGE_TITLE>Australia fuel shortage update</PAGE_TITLE><PAGE_PRECISEPUBTIMESTAMP>20261226083000</PAGE_PRECISEPUBTIMESTAMP><PAGE_AUTHORS>private author</PAGE_AUTHORS>";
 const rows=parseMediaGkg(f.join("\t"),now);assert.equal(rows.length,1);assert.equal(rows[0].dateType,"published");assert.ok(!JSON.stringify(rows).includes("private author"));
});
