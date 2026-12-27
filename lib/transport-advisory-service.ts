import {unstable_cache} from "next/cache";
import {advisorySources,parseTransportAdvisories,retainedAdvisories,snapshotDate,type AdvisorySource} from "./transport-advisories";
async function read(source:AdvisorySource){
 const config=advisorySources[source];
 try{
  const response=await fetch(config.url,{signal:AbortSignal.timeout(7500),next:{revalidate:900},headers:{Accept:"text/html","User-Agent":"OpenIntelBrief/1.0 (public civil safety advisory index)"}});
  if(!response.ok)throw new Error("Source unavailable");
  const html=await response.text();if(html.length>4_000_000)throw new Error("Oversize response");
  return {source,ok:true,items:parseTransportAdvisories(html,source)};
 }catch{return {source,ok:false,items:retainedAdvisories.filter(i=>i.source===source)};}
}
export const transportAdvisories=unstable_cache(async()=>{
 const data=await Promise.all((Object.keys(advisorySources) as AdvisorySource[]).map(read));
 return {checkedAt:new Date().toISOString(),snapshotDate,sources:data.map(({source,ok})=>({source,ok})),items:data.flatMap(({items})=>items)};
},["oib-civil-transport-advisories-v1"],{revalidate:900});
export type TransportPayload=Awaited<ReturnType<typeof transportAdvisories>>;
