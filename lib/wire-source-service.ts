import {unstable_cache} from "next/cache";
import {feedSources,mediaFeedSources,parseNews,type NewsItem} from "./feed-parsers";
import {originalPublisherPublications} from "./intel-wire";
const rapidSources=[...mediaFeedSources.filter(s=>s.id!=="globalvoices"),...feedSources.filter(s=>s.id==="un")];
// Fixed publisher feeds; shared cache keeps rapid banner polling separate from the slower global news index.
export const breakingPublisherFeed=unstable_cache(async()=>{
 const batches=await Promise.all(rapidSources.map(async s=>{
  try{const r=await fetch(s.url,{next:{revalidate:60},signal:AbortSignal.timeout(6000),headers:{Accept:"application/rss+xml, application/atom+xml, application/xml, text/xml","User-Agent":"OpenIntelBrief/1.0 (public source reader)"}});
   if(!r.ok)return [] as NewsItem[];const body=await r.text();if(body.length>3_000_000)return [];
   return parseNews(body,s,Date.now(),true);
  }catch{return [] as NewsItem[];}
 }));
 return originalPublisherPublications(batches.flat());
},["oib-breaking-publisher-wire-v4"],{revalidate:60});
