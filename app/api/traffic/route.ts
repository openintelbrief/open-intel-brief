import {createHash,timingSafeEqual} from "node:crypto";
import {NextResponse} from "next/server";
import {validTrafficBucket,trafficDay} from "@/lib/traffic-model";
import {recordTraffic,readTraffic} from "@/lib/traffic-store";
import {trafficReportHtml,trafficSummary} from "@/lib/traffic-report";
export const runtime="nodejs";
export const dynamic="force-dynamic";
export const maxDuration=15;
const headers={"Cache-Control":"private, no-store, max-age=0","X-Robots-Tag":"noindex, nofollow","Vary":"Authorization","X-Content-Type-Options":"nosniff","Referrer-Policy":"no-referrer","Content-Security-Policy":"default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'"};
function equal(value:string,expected:string|undefined){
 if(!expected)return false;
 const hash=(v:string)=>createHash("sha256").update(v).digest();
 return timingSafeEqual(hash(value),hash(expected));
}
const bearer=(request:Request)=>{const a=request.headers.get("authorization")??"";return a.startsWith("Bearer ")?a.slice(7):"";};
function owner(request:Request){
 const token=process.env.OIB_TRAFFIC_ADMIN_TOKEN;
 if(equal(bearer(request),token)||equal(bearer(request),process.env.CRON_SECRET))return true;
 const a=request.headers.get("authorization")??"";
 if(!a.startsWith("Basic ")||!token)return false;
 try{const decoded=Buffer.from(a.slice(6),"base64").toString("utf8");const separator=decoded.indexOf(":");return separator>0&&decoded.slice(0,separator)==="oib"&&equal(decoded.slice(separator+1),token);}catch{return false;}
}
export async function POST(request:Request){
 if(!equal(bearer(request),process.env.CRON_SECRET))return NextResponse.json({error:"Unauthorized"},{status:401,headers});
 try{
  if(Number(request.headers.get("content-length")??"0")>1024)return NextResponse.json({error:"Too large"},{status:413,headers});
  const body=await request.text();if(body.length>1024)return NextResponse.json({error:"Too large"},{status:413,headers});
  let bucket:unknown;try{bucket=JSON.parse(body);}catch{return NextResponse.json({error:"Invalid JSON"},{status:400,headers});}
  if(!validTrafficBucket(bucket))return NextResponse.json({error:"Invalid categories"},{status:400,headers});
  await recordTraffic(bucket);
  return new Response(null,{status:204,headers});
 }catch{console.warn("OIB aggregate traffic storage unavailable");return NextResponse.json({error:"Storage unavailable"},{status:503,headers});}
}
export async function GET(request:Request){
 if(!owner(request))return NextResponse.json({error:"Private traffic report. Authorised access required."},{status:401,headers:{...headers,...(process.env.OIB_TRAFFIC_ADMIN_TOKEN?{"WWW-Authenticate":'Basic realm="OIB traffic report", charset="UTF-8"'}:{})}});
 const params=new URL(request.url).searchParams;
 const n=Number(params.get("days")??7),days=Number.isInteger(n)?Math.max(1,Math.min(90,n)):7;
 try{
  const rows=await readTraffic(days);
  if(params.get("format")==="json")return NextResponse.json({status:"connected",asOf:new Date().toISOString(),timeZone:"Australia/Sydney",throughDay:trafficDay(),days,...trafficSummary(rows),rows},{headers});
  return new Response(trafficReportHtml(rows,days),{headers:{...headers,"Content-Type":"text/html; charset=utf-8"}});
 }catch{return NextResponse.json({status:"unavailable",error:"Traffic storage unavailable"},{status:503,headers});}
}
