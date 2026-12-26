import {unstable_cache} from "next/cache";
import {collectNews} from "./news-service";
import {parseMediaNews} from "./media-news";
import {readArchive} from "./archive-store";
import {canonicalArticleUrl} from "./archive-model";
import type {NewsItem} from "./feed-parsers";
const query="(naval OR navy OR maritime OR shipping) (procurement OR shipbuilding OR budget OR policy OR treaty OR contract OR security OR piracy OR disruption OR trade) sourcelang:english";
const url="https://api.gdeltproject.org/api/v2/doc/doc?"+new URLSearchParams({query,mode:"ArtList",format:"json",maxrecords:"100",timespan:"7d",sort:"DateDesc"});
const reviewed:NewsItem[]=[{id:"italy-naval-procurement-20261218",title:"Italy announces naval procurement contract",source:"Reuters · reviewed",url:"https://www.reuters.com/business/aerospace-defense/fincantieri-leonardo-jv-signs-contract-with-italian-navy-worth-11-billion-source-2026-12-18/",published:"2026-12-18T10:49:21Z",dateType:"reviewed",sourceType:"media",category:"Military",region:"Europe",countries:["IT"],maritimePolicy:true}];
export const navalPolicyFeed=unstable_cache(async()=>{
 const [feed,index,archive]=await Promise.all([
  collectNews().catch(()=>null),
  fetch(url,{next:{revalidate:86400,tags:["oib-nav-policy-v1"]},signal:AbortSignal.timeout(7000)}).then(async r=>{if(!r.ok)throw Error("Index unavailable");return {ok:true,items:parseMediaNews(await r.json())};}).catch(()=>({ok:false,items:[] as NewsItem[]})),
  readArchive({country:"",category:"Military",query:"Maritime ",days:28,reviewed:false,page:1},1000).catch(()=>null)
 ]);
 // Only the deliberately sanitised maritime policy label is eligible from stored archive reports.
 const retained=(archive?.rows??[]).filter(i=>i.strategic&&(i.title.startsWith("Maritime policy / procurement report · ")||i.title.startsWith("Maritime security / trade report · "))).map(i=>({...i,maritimePolicy:i.title.startsWith("Maritime policy / procurement report · "),maritimeSecurity:i.title.startsWith("Maritime security / trade report · ")}));
 const byUrl=new Map<string,NewsItem>();
 for(const i of [...reviewed,...(feed?.archiveCandidates??[]),...(feed?.items??[]),...index.items,...retained]){
  const key=canonicalArticleUrl(i.url);if(!(i.maritimePolicy||i.maritimeSecurity)||!key)continue;
  const previous=byUrl.get(key);
  if(!previous||(previous.dateType==="indexed"&&i.dateType==="published"))byUrl.set(key,i);
 }
 return {checkedAt:new Date().toISOString(),items:[...byUrl.values()].sort((a,b)=>b.published.localeCompare(a.published)),sourceCoverage:feed?.sources.filter(s=>s.ok).length??0,totalSources:feed?.sources.length??0,indexResponded:index.ok,archiveStatus:archive?.status??"unavailable"};
},["oib-nav-policy-v3"],{revalidate:86400,tags:["oib-nav-policy-v1"]});
export function recentNavalPolicy(items:NewsItem[],now=Date.now()){return items.filter(i=>(i.maritimePolicy||i.maritimeSecurity)&&Date.parse(i.published)<=now&&Date.parse(i.published)>=now-28*86400000);}
