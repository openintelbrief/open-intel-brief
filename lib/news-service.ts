import {feedSources,parseNews,dedupeNews} from "./feed-parsers";
import {unstable_cache} from "next/cache";
export const newsFeed=unstable_cache(async()=>{
 const results=await Promise.all(feedSources.map(async source=>{
  try{const r=await fetch(source.url,{next:{revalidate:300},signal:AbortSignal.timeout(6500),headers:{Accept:"application/rss+xml, application/atom+xml, application/xml, text/xml, */*","User-Agent":"OpenIntelBrief/1.0 (public source reader)"}});
   if(!r.ok)throw Error("Feed unavailable");const body=await r.text();if(body.length>3_000_000)throw Error("Feed too large");
   return {id:source.id,ok:true,items:parseNews(body,source)};
  }catch{return {id:source.id,ok:false,items:[]};}
 }));
 return {items:dedupeNews(results.flatMap(r=>r.items)).slice(0,300),checkedAt:new Date().toISOString(),sources:results.map(({id,ok})=>({id,ok})),refreshSeconds:300};
},["oib-public-news-v8"],{revalidate:300});
export type NewsPayload=Awaited<ReturnType<typeof newsFeed>>;
