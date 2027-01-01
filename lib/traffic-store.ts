import {neon} from "@neondatabase/serverless";
import {Pool} from "pg";
import {parseIntoClientConfig} from "pg-connection-string";
import {getIntegrationToken} from "@vercel/integrations";
import {attachDatabasePool} from "@vercel/functions";
import {trafficDay,type TrafficBucket} from "./traffic-model";

// Same connection conventions as the existing OIB archive, but separate aggregate table.
function connection(){
 if(process.env.OIB_DATABASE_URL)return {url:process.env.OIB_DATABASE_URL,alias:"neon/OIB"};
 const url=process.env.DATABASE_URL;
 try{if(url&&/\.neon\.(tech|com)$/.test(new URL(url).hostname))return {url,alias:"neon"};}catch{}
 return null;
}
let pool:Pool|undefined;
let schemaPromise:Promise<void>|undefined;
type Row=Record<string,unknown>;
async function query(sql:string,params:unknown[]=[]):Promise<Row[]>{
 const c=connection();if(!c)throw Error("Traffic database not configured");
 if(new URL(c.url).password){
  const client=neon(c.url,{fetchOptions:{signal:AbortSignal.timeout(6000),cache:"no-store"}});
  return await client.query(sql,params) as Row[];
 }
 if(!pool){
  pool=new Pool({...parseIntoClientConfig(c.url),password:()=>getIntegrationToken(c.alias),idleTimeoutMillis:5000,connectionTimeoutMillis:6000,statement_timeout:6000,max:2});
  attachDatabasePool(pool);
 }
 return (await pool.query(sql,params)).rows;
}
const schema="CREATE TABLE IF NOT EXISTS oib_traffic_daily (day date NOT NULL, source text NOT NULL, medium text NOT NULL, campaign text NOT NULL, section text NOT NULL, requests bigint NOT NULL DEFAULT 0 CHECK (requests >= 0), PRIMARY KEY(day,source,medium,campaign,section))";
function ready(){
 if(!schemaPromise)schemaPromise=query(schema).then(()=>{}).catch(e=>{schemaPromise=undefined;throw e;});
 return schemaPromise;
}
export async function recordTraffic(bucket:TrafficBucket){
 await ready();
 await query("WITH expired AS (DELETE FROM oib_traffic_daily WHERE day < $1::date - 89) INSERT INTO oib_traffic_daily(day,source,medium,campaign,section,requests) VALUES($1,$2,$3,$4,$5,1) ON CONFLICT(day,source,medium,campaign,section) DO UPDATE SET requests=oib_traffic_daily.requests+1",[trafficDay(),bucket.source,bucket.medium,bucket.campaign,bucket.section]);
}
export type TrafficRow=TrafficBucket&{day:string;requests:number};
export async function readTraffic(days:number):Promise<TrafficRow[]>{
 await ready();
 const rows=await query("SELECT to_char(day,'YYYY-MM-DD') AS day,source,medium,campaign,section,requests FROM oib_traffic_daily WHERE day BETWEEN $1::date - ($2::integer-1) AND $1::date ORDER BY day DESC,requests DESC",[trafficDay(),days]);
 return rows.map(r=>({day:String(r.day),source:r.source,medium:r.medium,campaign:r.campaign,section:r.section,requests:Number(r.requests)} as TrafficRow));
}
