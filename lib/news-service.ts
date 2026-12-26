import {bulkNewsIndex} from "./incident-service";
import {mediaIndexUrl,parseMediaNews} from "./media-news";
import {sourceTypeForUrl} from "./source-types";
import type {NewsItem} from "./feed-parsers";
import {relevanceTags} from "./news-relevance";
import {feedSources,parseNews,dedupeNews} from "./feed-parsers";
import {editorialBriefs,fromReports} from "./brief";
import {reviewedIncidents} from "./incident-snapshots";
import {byCode} from "./countries";
import {unstable_cache} from "next/cache";
export const newsFeed=unstable_cache(async()=>{
 const official=Promise.all(feedSources.map(async source=>{
  try{const r=await fetch(source.url,{next:{revalidate:300},signal:AbortSignal.timeout(6500),headers:{Accept:"application/rss+xml, application/atom+xml, application/xml, text/xml, */*","User-Agent":"OpenIntelBrief/1.0 (public source reader)"}});
   if(!r.ok)throw Error("Feed unavailable");const body=await r.text();if(body.length>3_000_000)throw Error("Feed too large");
   return {id:source.id,ok:true,items:parseNews(body,source)};
  }catch{return {id:source.id,ok:false,items:[]};}
 }));
 const media=async()=>{try{
  const r=await fetch(mediaIndexUrl,{next:{revalidate:300},signal:AbortSignal.timeout(6500),headers:{Accept:"application/json","User-Agent":"OpenIntelBrief/1.0 (public source reader)"}});
  if(!r.ok)throw Error("Media index unavailable");const body=await r.text();if(body.length>2_000_000)throw Error("Media index response too large");
  return {id:"gdelt-media",ok:true,items:parseMediaNews(JSON.parse(body))};
 }catch{return {id:"gdelt-media",ok:false,items:[] as NewsItem[]};}};
 const [officialResults,doc,bulk]=await Promise.all([official,media(),bulkNewsIndex().then(d=>({ok:true,items:d.news})).catch(()=>({ok:false,items:[] as NewsItem[]}))]);
 const mediaResult={id:"gdelt-media",ok:doc.ok||bulk.ok,items:dedupeNews([...doc.items,...bulk.items]).slice(0,250)};
 const results=[...officialResults,mediaResult];
 const live=dedupeNews([...dedupeNews(officialResults.flatMap(r=>r.items)).slice(0,250),...mediaResult.items.slice(0,250)]);
 const age=Date.now()-30*86400000;
 const fallback=live.length===0;
 const dated:NewsItem[]=dedupeNews([...editorialBriefs,...fromReports(reviewedIncidents)].filter(i=>Date.parse(i.date)>=age&&Date.parse(i.date)<=Date.now()).map(i=>({id:i.id,title:i.title,url:i.url,published:i.date,dateType:"reviewed",source:"OIB reviewed · "+i.source,sourceType:sourceTypeForUrl(i.url),region:i.countries.length===1?(byCode(i.countries[0])?.region??"Global"):"Global",category:i.topic,countries:i.countries,scopeTags:relevanceTags({title:i.title,topic:i.topic,summary:i.summary,countries:i.countries})})));
 // Preserve dated reviewed reports as a clearly labelled fallback for a missing source class.
 const retained=dedupeNews([...live,...dated.filter(i=>fallback||!live.some(n=>n.sourceType===i.sourceType))]);

 return {items:retained,checkedAt:new Date().toISOString(),sources:results.map(({id,ok})=>({id,ok})),refreshSeconds:300,fallback,media:{ok:mediaResult.ok,articles:mediaResult.items.length,publishers:new Set(mediaResult.items.map(i=>i.source)).size,indexSources:{doc:doc.ok,bulk:bulk.ok}},official:{ok:officialResults.filter(s=>s.ok).length,total:officialResults.length,articles:officialResults.reduce((n,s)=>n+s.items.length,0)}};
},["oib-public-news-v10-media"],{revalidate:300});
export type NewsPayload=Awaited<ReturnType<typeof newsFeed>>;
