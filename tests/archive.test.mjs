import {test} from "node:test";
import assert from "node:assert/strict";
import {PGlite} from "@electric-sql/pglite";
import {archiveCandidates,canonicalArticleUrl,parseArchiveFilters,filterArchive,groupArchive} from "../lib/archive-model.ts";
import {archiveSchema,archiveUpsert,archiveStateUpsert} from "../lib/archive-sql.ts";
const seen="2026-12-27T00:00:00Z";
const item=(title,url,extra={})=>({id:url,title,url,published:"2026-12-26T18:00:00Z",source:"Test source",sourceType:"media",dateType:"published",category:"Economy",region:"Global",countries:["AU"],...extra});
test("archive canonicalises tracking parameters and preserves independent publisher URLs",()=>{
 const a=item("Australia announces trade policy reforms for agricultural exporters","https://example.com/a?utm_source=x#fragment");
 const b=item(a.title,"https://example.net/a");
 const reviewed={...a,dateType:"reviewed",title:"Reviewed report on Australian trade policy"};
 const rows=archiveCandidates([a,b,reviewed,item("Future report","https://example.com/f",{published:"2030-01-01"}),item("Invalid","http://example.com/b")],seen);
 assert.equal(rows.length,2);assert.equal(rows[0].url,"https://example.com/a");assert.equal(rows[0].dateType,"reviewed");assert.equal(rows[0].firstSeen,seen);
 assert.equal(canonicalArticleUrl("https://example.com/a?article=2&utm_x=3"),"https://example.com/a?article=2");
 assert.equal(canonicalArticleUrl("https://user:pass@example.com/"),null);
});
test("filters and conservative grouping preserve strategic leads as separate reports",()=>{
 const title="Australia announces agricultural trade policy reforms for exporters";
 const rows=archiveCandidates([item(title,"https://a.example/a"),item("Australia announces new agricultural trade policy reforms for exporters","https://b.example/b"),item(title,"https://c.example/c",{strategic:true}),item(title,"https://d.example/d",{countries:["NZ"]}),item("Public policy discussion","https://e.example/e",{category:"Geopolitics"})],seen);
 assert.equal(groupArchive(rows).length,4);
 const f=parseArchiveFilters({country:"au",category:"Economy",q:"trade",days:"7",page:"1"});
 assert.equal(filterArchive(rows,f,Date.parse(seen)).length,3);
 assert.deepEqual(parseArchiveFilters({country:"bad",days:"98",page:"-9",category:"fake"}),{country:"",category:"",query:"",days:30,reviewed:false,page:1});
});
const asSql=(r)=>({url:r.url,title:r.title,source:r.source,source_type:r.sourceType,date_type:r.dateType,published:r.published,region:r.region,category:r.category,countries:r.countries,scope_tags:r.scopeTags??[],strategic:r.strategic,first_seen:r.firstSeen,last_seen:r.lastSeen});
test("real PostgreSQL engine: idempotent schema, batch upsert, reviewed priority, provenance and source health",async()=>{
 const db=new PGlite();try{
 for(const q of [...archiveSchema,...archiveSchema])await db.exec(q);
 const r=item("Australia announces agricultural trade policy reforms for exporters","https://a.example/a");
 const initial=archiveCandidates([r],seen).map(asSql);
 await db.query(archiveUpsert,[JSON.stringify(initial)]);
 await db.query(archiveUpsert,[JSON.stringify(initial)]);
 const reviewed=archiveCandidates([{...r,title:"Review of Australian agricultural trade reform",dateType:"reviewed"}],"2026-12-27T01:00:00Z").map(asSql);
 await db.query(archiveUpsert,[JSON.stringify(reviewed)]);
 const retry=archiveCandidates([r],"2026-12-27T08:00:00Z").map(asSql);
 await db.query(archiveUpsert,[JSON.stringify(retry)]);
 const {rows}=await db.query("SELECT title,date_type,first_seen,last_seen,countries FROM oib_archive_reports");
 assert.equal(rows.length,1);assert.equal(rows[0].date_type,"reviewed");assert.equal(rows[0].title,reviewed[0].title);
 assert.equal(rows[0].first_seen.toISOString(),"2026-12-27T00:00:00.000Z");assert.equal(rows[0].last_seen.toISOString(),"2026-12-27T08:00:00.000Z");assert.deepEqual(rows[0].countries,["AU"]);
 await db.query(archiveStateUpsert,[seen,25,29]);await db.query(archiveStateUpsert,["2026-12-26T23:00:00Z",1,29]);
 const state=await db.query("SELECT responding FROM oib_archive_state");assert.equal(state.rows[0].responding,25);
 }finally{await db.close();}
});
