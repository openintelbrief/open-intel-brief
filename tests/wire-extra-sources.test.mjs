import {test} from "node:test";
import assert from "node:assert/strict";
import {parseNews} from "../lib/feed-parsers.ts";
import {additionalWireSources} from "../lib/wire-extra-sources.ts";

const now=Date.parse("2026-12-30T01:00:00Z");
test("additional wire sources are unique HTTPS feeds with explicit publisher hosts and types",()=>{
 assert.equal(additionalWireSources.length,16);
 assert.equal(new Set(additionalWireSources.map(s=>s.id)).size,16);
 for(const s of additionalWireSources){
  assert.equal(new URL(s.url).protocol,"https:");
  assert.ok(s.hosts.length);
  assert.ok(["official","media"].includes(s.sourceType));
 }
});
test("RSS 1.0 item publication metadata is opt-in and preserves the source timestamp",()=>{
 const source=additionalWireSources.find(s=>s.id==="rba");
 const xml='<rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#" xmlns:dc="http://purl.org/dc/elements/1.1/"><channel><dc:date>2026-12-30T00:50:00Z</dc:date></channel><item><title>Reserve Bank of Australia cuts interest rates</title><link>https://www.rba.gov.au/media-releases/example.html</link><dc:date>2026-12-29T15:45:00+10:00</dc:date></item></rdf:RDF>';
 const [entry]=parseNews(xml,source,now,true);
 assert.equal(entry.published,"2026-12-29T05:45:00.000Z");
 assert.equal(entry.dateType,"published");
 assert.equal(entry.sourceType,"official");
 assert.equal(parseNews(xml,{...source,rss1PublicationDate:false},now,true).length,0);
 assert.equal(parseNews(xml.replace("<dc:date>2026-12-29T15:45:00+10:00</dc:date>",""),source,now,true).length,0);
});
test("updated-only Atom entries and untrusted publisher links remain excluded",()=>{
 const source=additionalWireSources.find(s=>s.id==="nz-government");
 const xml='<feed><entry><title>Government announces new sanctions</title><link rel="alternate" href="https://www.beehive.govt.nz/release/example"/><updated>2026-12-29T18:00:00Z</updated></entry></feed>';
 assert.equal(parseNews(xml,source,now,true).length,0);
 assert.equal(parseNews(xml.replace("<updated>","<published>").replace("</updated>","</published>"),source,now,true).length,1);
 assert.equal(parseNews(xml.replace("<updated>","<published>").replace("</updated>","</published>").replace("www.beehive.govt.nz","example.test"),source,now,true).length,0);
});
