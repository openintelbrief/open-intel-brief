import {bulkNewsIndex} from "./incident-service";
import {mediaIndexUrl,regionalMediaIndexUrls,parseMediaNews} from "./media-news";
import {sourceTypeForUrl} from "./source-types";
import type {NewsItem} from "./feed-parsers";
import {relevanceTags,isRoutineNonIntelNews} from "./news-relevance";
import {feedSources,mediaFeedSources,parseNews,dedupeNews} from "./feed-parsers";
import {editorialBriefs,fromReports} from "./brief";
import {reviewedIncidents} from "./incident-snapshots";
import {byCode} from "./countries";
import {unstable_cache} from "next/cache";
export const collectNews=unstable_cache(async()=>{
 const rss=(sources:typeof feedSources)=>Promise.all(sources.map(async source=>{
  try{const r=await fetch(source.url,{next:{revalidate:300},signal:AbortSignal.timeout(6500),headers:{Accept:"application/rss+xml, application/atom+xml, application/xml, text/xml, */*","User-Agent":"OpenIntelBrief/1.0 (public source reader)"}});
   if(!r.ok)throw Error("Feed unavailable");const body=await r.text();if(body.length>3_000_000)throw Error("Feed too large");
   return {id:source.id,ok:true,items:parseNews(body,source)};
  }catch{return {id:source.id,ok:false,items:[]};}
 }));
 const media=async(url:string,id:string)=>{try{
  const r=await fetch(url,{next:{revalidate:300},signal:AbortSignal.timeout(6500),headers:{Accept:"application/json","User-Agent":"OpenIntelBrief/1.0 (public source reader)"}});
  if(!r.ok)throw Error("Media index unavailable");const body=await r.text();if(body.length>2_000_000)throw Error("Media index response too large");
  return {id,ok:true,items:parseMediaNews(JSON.parse(body))};
 }catch{return {id,ok:false,items:[] as NewsItem[]};}};
 const [officialResults,directResults,docs,bulk]=await Promise.all([rss(feedSources),rss(mediaFeedSources),Promise.all([mediaIndexUrl,...regionalMediaIndexUrls].map((url,i)=>media(url,"gdelt-"+i))),bulkNewsIndex().then(d=>({ok:true,items:d.news})).catch(()=>({ok:false,items:[] as NewsItem[]}))]);
 const indexItems=dedupeNews([...docs.flatMap(d=>d.items),...bulk.items]);
 const directItems=dedupeNews(directResults.flatMap(r=>r.items));
 const mediaResult={id:"gdelt-media",ok:docs.some(d=>d.ok)||bulk.ok,items:indexItems};
 const results=[...officialResults,...directResults,...docs,{id:"gdelt-bulk",ok:bulk.ok}];
 // Reserve room for each newsroom and region; do not let one high-volume source hide the rest.
 const live=dedupeNews([...dedupeNews(officialResults.flatMap(r=>r.items)).slice(0,250),...directItems.slice(0,600),...indexItems.slice(0,400)]);
 const archiveCandidates=[...officialResults.flatMap(r=>r.items),...directResults.flatMap(r=>r.items),...docs.flatMap(r=>r.items),...bulk.items].filter(i=>!isRoutineNonIntelNews(i));
 const age=Date.now()-30*86400000;
 const fallback=live.length===0;
 const dated:NewsItem[]=dedupeNews([...editorialBriefs,...fromReports(reviewedIncidents)].filter(i=>Date.parse(i.date)>=age&&Date.parse(i.date)<=Date.now()).map(i=>({id:i.id,title:i.title,url:i.url,published:i.date,dateType:"reviewed",source:"OIB reviewed · "+i.source,sourceType:sourceTypeForUrl(i.url),region:i.countries.length===1?(byCode(i.countries[0])?.region??"Global"):"Global",category:i.topic,countries:i.countries,scopeTags:relevanceTags({title:i.title,topic:i.topic,summary:i.summary,countries:i.countries})})));
 // Retain explicitly dated reviewed reports alongside current publisher metadata.
 const retained=dedupeNews([...live.filter(i=>!dated.some(d=>d.url===i.url)),...dated]);

 return {archiveCandidates,items:retained,checkedAt:new Date().toISOString(),sources:results.map(({id,ok})=>({id,ok})),refreshSeconds:300,fallback,media:{ok:mediaResult.ok||directResults.some(s=>s.ok),articles:dedupeNews([...directItems,...indexItems]).length,publishers:new Set([...directItems,...indexItems].map(i=>i.source)).size,direct:{ok:directResults.filter(s=>s.ok).length,total:directResults.length,articles:directItems.length},indexSources:{doc:docs.some(d=>d.ok),bulk:bulk.ok}},official:{ok:officialResults.filter(s=>s.ok).length,total:officialResults.length,articles:officialResults.reduce((n,s)=>n+s.items.length,0)}};
},["oib-public-news-v15-intelligence-only"],{revalidate:300});
export async function newsFeed(){const {archiveCandidates:_,...publicData}=await collectNews();return {...publicData,items:publicData.items.filter(i=>!isRoutineNonIntelNews(i))};}
export type NewsPayload=Awaited<ReturnType<typeof newsFeed>>;
