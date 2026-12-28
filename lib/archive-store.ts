import {neon} from "@neondatabase/serverless";
import {Pool} from "pg";
import {parseIntoClientConfig} from "pg-connection-string";
import {getIntegrationToken} from "@vercel/integrations";
import {attachDatabasePool} from "@vercel/functions";
import {archiveCandidates,archivePageSize,type ArchiveFilters,type ArchiveReport} from "./archive-model";
import {archiveSchema,archiveUpsert,archiveStateUpsert} from "./archive-sql";
import {nonIntelArchivePatterns,isRoutineNonIntelNews} from "./news-relevance";
import type {NewsItem} from "./feed-parsers";
const connection=()=>{if(process.env.OIB_DATABASE_URL)return {url:process.env.OIB_DATABASE_URL,alias:"neon/OIB"};const url=process.env.DATABASE_URL;try{if(url&&/\.neon\.(tech|com)$/.test(new URL(url).hostname))return {url,alias:"neon"};}catch{}return null;};
let schemaReady=false;
let pool:Pool|undefined;
type Statement={query:string;params:unknown[]};
const stmt=(query:string,params:unknown[]=[]):Statement=>({query,params});
async function transaction(statements:Statement[],readOnly=false):Promise<Record<string,any>[][]>{
 const c=connection();if(!c)throw Error("Archive not configured");
 // Password-based local connection, or Vercel Marketplace passwordless OIDC.
 if(new URL(c.url).password){const sql=neon(c.url,{fetchOptions:{signal:AbortSignal.timeout(9000),cache:"no-store"}});return sql.transaction(statements.map(s=>sql.query(s.query,s.params)),{readOnly});}
 if(!pool){pool=new Pool({...parseIntoClientConfig(c.url),password:()=>getIntegrationToken(c.alias),idleTimeoutMillis:5000,connectionTimeoutMillis:9000,statement_timeout:9000,max:2});attachDatabasePool(pool);}
 const client=await pool.connect();try{await client.query(readOnly?"BEGIN READ ONLY":"BEGIN");const results=[];for(const s of statements)results.push((await client.query(s.query,s.params)).rows);await client.query("COMMIT");return results;}catch(e){await client.query("ROLLBACK").catch(()=>{});throw e;}finally{client.release();}
}
export type ArchiveStatus="connected"|"not-configured"|"awaiting-collection"|"unavailable";
export async function persistArchive(items:NewsItem[],observed:string,responding:number,total:number){
 if(!connection())return {status:"not-configured" as const};
 if(!process.env.CRON_SECRET)return {status:"authorization-required" as const};
 try{
  const rows=archiveCandidates(items,observed);
  if(!schemaReady){await transaction(archiveSchema.map(q=>stmt(q)));schemaReady=true;}
  const payload=rows.map(r=>({url:r.url,title:r.title,source:r.source,source_type:r.sourceType,date_type:r.dateType,published:r.published,region:r.region,category:r.category,countries:r.countries,scope_tags:r.scopeTags??[],strategic:r.strategic,first_seen:r.firstSeen,last_seen:r.lastSeen}));
  // A separate transaction initialises the tables, then one atomic write records the batch and source health.
  await transaction([stmt(archiveUpsert,[JSON.stringify(payload)]),stmt(archiveStateUpsert,[observed,responding,total])]);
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
  const where:string[]=[],params:(string|number)[]=[];
  const arg=(v:string|number)=>{params.push(v);return "$"+params.length;};
  const noise=nonIntelArchivePatterns();
  // Suppress old sports/entertainment metadata without deleting the archive or breaking pagination totals.
  where.push("NOT ((title ~* "+arg(noise.title)+" OR url ~* "+arg(noise.url)+" OR category ~* "+arg(noise.category)+") AND NOT (title ~* "+arg(noise.strategicException)+"))");
  if(filters.country)where.push("countries @> ARRAY["+arg(filters.country)+"]::text[]");
  if(filters.category)where.push("category = "+arg(filters.category));
  if(filters.reviewed)where.push("date_type = 'reviewed'");
  if(filters.query){const q=arg(filters.query.toLowerCase());where.push("(strpos(lower(title), "+q+")>0 OR strpos(lower(source), "+q+")>0)");}
  if(filters.days)where.push("published >= now() - ("+arg(filters.days)+"::integer * interval '1 day')");
  const suffix=where.length?" WHERE "+where.join(" AND "):"";
  const offset=(filters.page-1)*limit;
  const [rows,counts,state]=await transaction([
   stmt("SELECT "+cols+" FROM oib_archive_reports"+suffix+" ORDER BY published DESC,url LIMIT "+(Math.min(Math.max(1,limit),1000))+" OFFSET "+offset,params),
   stmt("SELECT count(*)::integer AS total FROM oib_archive_reports"+suffix,params),
   stmt("SELECT collected_at,responding,total,(SELECT min(first_seen) FROM oib_archive_reports) AS first_collected FROM oib_archive_state WHERE id=1",[])
  ],true);
  const s=state[0];
  return {status:"connected",rows:rows.map(mapRow).filter(r=>!isRoutineNonIntelNews(r)),total:Number(counts[0]?.total??0),lastCollection:s?.collected_at?new Date(s.collected_at).toISOString():null,firstCollected:s?.first_collected?new Date(s.first_collected).toISOString():null,responding:s?Number(s.responding):null,sources:s?Number(s.total):null};
 }catch(error){if(typeof error==="object"&&error&&"code" in error&&error.code==="42P01")return {...empty,status:"awaiting-collection"};console.error("OIB archive read failed");return {...empty,status:"unavailable"};}
}

export type IncidentSnapshot={name:string;checkedAt:string;items:import("./incident-reports").IncidentReport[]};
// Independent snapshot table: a failed source never overwrites its last successful result.
export async function incidentSnapshots(successful:IncidentSnapshot[]):Promise<IncidentSnapshot[]>{
 if(!connection()||!process.env.CRON_SECRET)return [];
 try{
  const [, ,rows]=await transaction([
   stmt("CREATE TABLE IF NOT EXISTS oib_incident_snapshots (name text PRIMARY KEY, checked_at timestamptz NOT NULL, items jsonb NOT NULL)"),
   stmt("INSERT INTO oib_incident_snapshots(name,checked_at,items) SELECT name,checked_at,items FROM jsonb_to_recordset($1::jsonb) AS s(name text,checked_at timestamptz,items jsonb) ON CONFLICT(name) DO UPDATE SET checked_at=EXCLUDED.checked_at,items=EXCLUDED.items WHERE EXCLUDED.checked_at>=oib_incident_snapshots.checked_at",[JSON.stringify(successful.map(s=>({name:s.name,checked_at:s.checkedAt,items:s.items.slice(0,250)})))]),
   stmt("SELECT name,checked_at,items FROM oib_incident_snapshots WHERE checked_at>=now()-interval '30 days'")
  ]);
  return rows.flatMap(r=>Array.isArray(r.items)&&typeof r.name==="string"?[{name:r.name,checkedAt:new Date(String(r.checked_at)).toISOString(),items:r.items}]:[]);
 }catch{console.error("OIB incident snapshot storage unavailable");return [];}
}
