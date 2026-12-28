import {test} from "node:test";
import assert from "node:assert/strict";
import {isRoutineNonIntelNews,newsMatchesScope,nonIntelArchivePatterns} from "../lib/news-relevance.ts";
import {dedupeNews,parseNews,mediaFeedSources} from "../lib/feed-parsers.ts";
import {parseMediaNews} from "../lib/media-news.ts";
import {archiveCandidates,filterArchive} from "../lib/archive-model.ts";
import {selectIntelWire} from "../lib/intel-wire.ts";
import {combineBriefs} from "../lib/brief.ts";
const now=Date.parse("2026-12-28T00:00:00Z"),stamp="2026-12-27T12:00:00Z";
const noise=[{title:"Australia coach Popovic to depart Socceroos, pursue club role",url:"https://www.reuters.com/a"},{title:"Australia announces new awards",url:"https://www.bbc.com/news/entertainment-arts-123"},{title:"Singer announces album release",url:"https://www.reuters.com/c"},{title:"Australia announces new team",url:"https://www.reuters.com/d",category:"Sports"}];
const relevant={title:"Australia announces new energy policy",url:"https://www.reuters.com/e"};
test("exclude sports and entertainment from all news scopes, retain material public-interest exceptions",()=>{
 for(const i of noise){assert.ok(isRoutineNonIntelNews(i),i.title);assert.equal(newsMatchesScope(i,"world"),false);}
 assert.equal(isRoutineNonIntelNews(relevant),false);
 assert.equal(isRoutineNonIntelNews({title:"Football club confirms customer data breach",url:"https://www.reuters.com/sports/cyber"}),false);
 assert.equal(isRoutineNonIntelNews({title:"Government announces international sanctions",url:"https://example.test/a"}),false);
 assert.ok(nonIntelArchivePatterns().title.includes("\\y"));
});
test("raw RSS sections and media index titles are filtered before transformation",()=>{
 const source=mediaFeedSources.find(s=>s.hosts.includes("www.bbc.com"))??{id:"fixture",name:"BBC News",sourceType:"media",kind:"World",region:"Global",hosts:["www.bbc.com"]};
 const xml="<rss><channel>"+[{title:noise[0].title,path:"/a"},{title:"Australia announces new awards",path:"/news/entertainment-arts-123"},{title:"Australia announces new team",path:"/c",category:"Sports"},{title:relevant.title,path:"/d"}].map(i=>"<item><title>"+i.title+"</title><link>https://www.bbc.com"+i.path+"</link><pubDate>"+stamp+"</pubDate><category>"+(i.category??"World")+"</category></item>").join("")+"</channel></rss>";
 assert.deepEqual(parseNews(xml,source,now).map(i=>i.title),[relevant.title]);
 assert.deepEqual(parseMediaNews({articles:[...noise.slice(0,3),relevant].map(i=>({...i,seendate:"20261227T120000Z"}))},now).map(i=>i.title),[relevant.title]);
});
test("retained reports and archive display exclude routine content",()=>{
 const news=[...noise,relevant].map(i=>({...i,id:i.url,published:stamp,source:"Fixture",region:"Global",category:i.category??"World",countries:["AU"]}));
 assert.deepEqual(dedupeNews(news).map(i=>i.title),[relevant.title]);
 assert.deepEqual(archiveCandidates(news,new Date(now).toISOString()).map(i=>i.title),[relevant.title]);
 assert.deepEqual(filterArchive(news.map(i=>({...i,firstSeen:stamp,lastSeen:stamp})),{country:"",category:"",query:"",days:0,reviewed:false,page:1},now).map(i=>i.title),[relevant.title]);
 assert.ok(combineBriefs(news,[],now).every(i=>!isRoutineNonIntelNews(i)));
});
test("one wire handles pending X reporting and excludes even reviewed sports",()=>{
 const base={title:"Verification Pending — Diplomatic talks reported",summary:"Attributed report.",why:"Diplomacy.",watch:"Statements.",confidence:"Verification Pending",reviewed:true,evidenceConfidence:"low",topic:"Geopolitics",countries:[],source:"X source",date:stamp};
 const wire=selectIntelWire([{...base,id:"x",url:"https://x.com/example/status/1"},{...base,...noise[0],id:"sport"}],now);
 assert.equal(wire.length,1);assert.equal(wire[0].status,"Verification Pending");assert.equal(wire[0].source,"X source");
});