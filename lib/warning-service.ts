import {unstable_cache} from "next/cache";
import {collectCivilWarnings} from "./automatic-civil-warnings";
import {recentCivilWarnings,reviewedCivilWarningNotices} from "./reviewed-civil-warnings";
import {warningSources,parseCap,activeCap,capCandidates,parseNws,parseGdacs,uniqueWarnings,type WarningSource,type PublicWarning} from "./national-warnings";
async function getText(url:string,signal:AbortSignal,max=1_500_000){
 const r=await fetch(url,{signal,cache:"no-store",redirect:"error",headers:{Accept:"application/xml, application/rss+xml, application/atom+xml, application/geo+json, application/json, */*","User-Agent":"OpenIntelBrief/1.0 (public alerts; contact@openintelbrief.com)"}});
 if(!r.ok||Number(r.headers.get("content-length")??0)>max)throw Error("Source unavailable");
 const reader=r.body?.getReader();if(!reader)throw Error("No response");let total=0;const chunks:Uint8Array[]=[];
 while(true){const {done,value}=await reader.read();if(done)break;total+=value.length;if(total>max){await reader.cancel();throw Error("Oversize response");}chunks.push(value);}
 return Buffer.concat(chunks).toString("utf8");
}
async function readSource(s:WarningSource){
 const signal=AbortSignal.timeout(9500);
 try{const body=await getText(s.url,signal);if(s.kind==="nws")return {id:s.id,country:s.country,name:s.name,ok:true,partial:false,items:parseNws(JSON.parse(body),s)};
 if(s.kind==="gdacs")return {id:s.id,name:s.name,ok:true,partial:false,items:parseGdacs(body,s)};
 const candidates=capCandidates(body,s);const messages=await Promise.allSettled(candidates.map(async c=>parseCap(await getText(c.url,signal,350000),s,c.url)));
 const valid=messages.flatMap(m=>m.status==="fulfilled"&&m.value?[m.value]:[]);
 const partial=messages.some(m=>m.status==="rejected");
 // A missed update/cancellation may invalidate earlier alerts. Fail closed on incomplete retrieval.
 return {id:s.id,country:s.country,name:s.name,ok:!partial,partial,items:partial?[]:activeCap(valid)};
 }catch{return {id:s.id,country:s.country,name:s.name,ok:false,partial:false,items:[] as PublicWarning[]};}
}
const cachedPublicWarnings=unstable_cache(async()=>{
 const [results,civil]=await Promise.all([Promise.all(warningSources.map(readSource)),collectCivilWarnings()]);return {civilSourceHealth:civil.health,automaticNotices:civil.records,checkedAt:new Date().toISOString(),refreshSeconds:120,sources:results.map(({items,...s})=>s),items:uniqueWarnings(results.flatMap(r=>r.items))};
},["oib-national-public-warnings-v4"],{revalidate:120,tags:["oib-public-warnings"]});
export async function publicWarnings(){const snapshot=await cachedPublicWarnings();const {automaticNotices,...rest}=snapshot;return {...rest,reportedNotices:recentCivilWarnings([...reviewedCivilWarningNotices,...automaticNotices])};}
export type WarningPayload=Awaited<ReturnType<typeof publicWarnings>>;
