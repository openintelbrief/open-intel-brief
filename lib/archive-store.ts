import {neon} from "@neondatabase/serverless";
import {archiveCandidates,archivePageSize,type ArchiveFilters,type ArchiveReport} from "./archive-model";
import {archiveSchema,archiveUpsert,archiveStateUpsert} from "./archive-sql";
import type {NewsItem} from "./feed-parsers";
const connection=()=>process.env.OIB_DATABASE_URL;
let schemaReady=false;
function db(){const url=connection();if(!url)return null;return neon(url,{fetchOptions:{signal:AbortSignal.timeout(9000),cache:"no-store"}});}
export type ArchiveStatus="connected"|"not-configured"|"unavailable";
export async function persistArchive(items:NewsItem[],observed:string,responding:number,total:number){
 if(!connection())return {status:"not-configured" as const};
 if(!process.env.CRON_SECRET)return {status:"authorization-required" as const};
 try{
  const sql=db()!;const rows=archiveCandidates(items,observed);
  if(!schemaReady){await sql.transaction(archiveSchema.map(q=>sql.query(q,[])));schemaReady=true;}
  const payload=rows.map(r=>({url:r.url,title:r.title,source:r.source,source_type:r.sourceType,date_type:r.dateType,published:r.published,region:r.region,category:r.category,countries:r.countries,scope_tags:r.scopeTags??[],strategic:r.strategic,first_seen:r.firstSeen,last_seen:r.lastSeen}));
  // A separate transaction initialises the tables, then one atomic write records the batch and source health.
  await sql.transaction([sql.query(archiveUpsert,[JSON.stringify(payload)]),sql.query(archiveStateUpsert,[observed,responding,total])]);
  return {status:"connected" as const,received:rows.length};
 }catch{console.error("OIB archive write failed");return {status:"unavailable" as const};}
}
const cols="url,title,source,source_type,date_type,published,region,category,countries,scope_tags,strategic,first_seen,last_seen";
function mapRow(r:Record<string,unknown>):ArchiveReport{
 return {id:String(r.url),url:String(r.url),title:String(r.title),source:String(r.source),sourceType:r.source_type as ArchiveReport["sourceType"],dateType:r.date_type as ArchiveReport["dateType"],published:new Date(String(r.published)).toISOString(),region:String(r.region),category:String(r.category),countries:r.countries as string[],scopeTags:r.scope_tags as ArchiveReport["scopeTags"],strategic:!!r.strategic,firstSeen:new Date(String(r.first_seen)).toISOString(),lastSeen:new Date(String(r.last_seen)).toISOString()};
}
export type ArchiveResult={status:ArchiveStatus;rows:ArchiveReport[];total:number;lastCollection:string|null;firstCollected:string|null;responding:number|null;sources:number|null};
export async function readArchive(filters:ArchiveFilters,limit=archivePageSize):Promise<ArchiveResult>{
 const empty={rows:[],total:0,lastCollection:null,firstCollected:null,responding:null,sources:null};
 if(!connection())return {...empty,status:"not-configured"};
 try{
  const sql=db()!,where:string[]=[],params:(string|number)[]=[];
  const arg=(v:string|number)=>{params.push(v);return "$"+params.length;};
  if(filters.country)where.push("countries @> ARRAY["+arg(filters.country)+"]::text[]");
  if(filters.category)where.push("category = "+arg(filters.category));
  if(filters.reviewed)where.push("date_type = 'reviewed'");
  if(filters.query){const q=arg(filters.query.toLowerCase());where.push("(strpos(lower(title), "+q+")>0 OR strpos(lower(source), "+q+")>0)");}
  if(filters.days)where.push("published >= now() - ("+arg(filters.days)+"::integer * interval '1 day')");
  const suffix=where.length?" WHERE "+where.join(" AND "):"";
  const offset=(filters.page-1)*limit;
  const [rows,counts,state]=await sql.transaction([
   sql.query("SELECT "+cols+" FROM oib_archive_reports"+suffix+" ORDER BY published DESC,url LIMIT "+(Math.min(Math.max(1,limit),1000))+" OFFSET "+offset,params),
   sql.query("SELECT count(*)::integer AS total FROM oib_archive_reports"+suffix,params),
   sql.query("SELECT collected_at,responding,total,(SELECT min(first_seen) FROM oib_archive_reports) AS first_collected FROM oib_archive_state WHERE id=1",[])
  ],{readOnly:true});
  const s=state[0];
  return {status:"connected",rows:rows.map(mapRow),total:Number(counts[0]?.total??0),lastCollection:s?.collected_at?new Date(s.collected_at).toISOString():null,firstCollected:s?.first_collected?new Date(s.first_collected).toISOString():null,responding:s?Number(s.responding):null,sources:s?Number(s.total):null};
 }catch{console.error("OIB archive read failed");return {...empty,status:"unavailable"};}
}
