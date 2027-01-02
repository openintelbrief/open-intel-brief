import {test} from "node:test";
import assert from "node:assert/strict";
import {parseCivilBlog,discoverCivilBlogs} from "../lib/automatic-civil-warnings.ts";
import {recentCivilWarnings} from "../lib/reviewed-civil-warnings.ts";
const now=Date.parse("2027-01-02T01:10:00Z");
const url="https://www.aljazeera.com/news/liveblog/2027/1/2/iran-war-live-us-israel-launch-fresh-air-strikes-as-blasts-rock-iran";
const card=(time,heading,body)=>'<div class="card-live" aria-label="Live blog update"><div class="date-relative__time">&nbsp;(<!-- -->'+time+' GMT<!-- -->)</div><h2>'+heading+'</h2><div class="card-live__content"><p>'+body+'</p></div><div class="liveblog-update-social-share__wrapper"></div></div>';
test("extracts public warnings but not incidents or predictions",()=>{
 const html=card("00:42","Israeli army issues precautionary directive to public","The Home Front Command issued a warning to residents.")+
 card("00:37","UAE urges residents to stay in safe places","The National Emergency Crisis and Disaster Management Authority urged residents to remain in a safe place.")+
 card("00:15","Saudi civil defence issues warning","Saudi Arabia civil defence has issued an early warning to alert residents.")+
 card("00:35","Explosions heard in Iraq","Explosions reported; no official notice.")+
 card("00:20","Iran warns of retaliation","A lawmaker threatened a response.")+
 card("00:15","UK travel advisory on Israel","Home Front Command issued a warning to residents.");
 const r=parseCivilBlog(html,url,now);
 assert.equal(r.parsed,6);assert.deepEqual(r.records.map(x=>x.country),["IL","AE","SA"]);assert.ok(r.records.every(x=>x.status==="source-reported"));
});
test("explicit newer cancellation suppresses an earlier notice",()=>{
 const r=parseCivilBlog(card("00:50","Saudi civil defence warning lifted","Saudi civil defence announced all-clear.")+card("00:15","Saudi civil defence issues warning","Saudi civil defence issued warning to residents."),url,now);
 assert.equal(r.records.length,2);assert.equal(recentCivilWarnings(r.records,now).length,0);
});
test("discovery accepts only recent Al Jazeera paths and ignores old ones",()=>{
 assert.deepEqual(discoverCivilBlogs('<a href="'+url+'">live</a><a href="/news/liveblog/2026/12/20/iran-old">old</a>',now),[url]);
});
