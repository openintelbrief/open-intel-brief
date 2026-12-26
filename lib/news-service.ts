import {relevanceTags} from "./news-relevance";
import {feedSources,parseNews,dedupeNews} from "./feed-parsers";
import {editorialBriefs,fromReports} from "./brief";
import {reviewedIncidents} from "./incident-snapshots";
import {byCode} from "./countries";
import {unstable_cache} from "next/cache";
export const newsFeed=unstable_cache(async()=>{
 const results=await Promise.all(feedSources.map(async source=>{
  try{const r=await fetch(source.url,{next:{revalidate:300},signal:AbortSignal.timeout(6500),headers:{Accept:"application/rss+xml, application/atom+xml, application/xml, text/xml, */*","User-Agent":"OpenIntelBrief/1.0 (public source reader)"}});
   if(!r.ok)throw Error("Feed unavailable");const body=await r.text();if(body.length>3_000_000)throw Error("Feed too large");
   return {id:source.id,ok:true,items:parseNews(body,source)};
  }catch{return {id:source.id,ok:false,items:[]};}
 }));
 const live=dedupeNews(results.flatMap(r=>r.items)).slice(0,300);
 const age=Date.now()-30*86400000;
 const fallback=live.length===0;
 const retained=fallback?dedupeNews([...editorialBriefs,...fromReports(reviewedIncidents)].filter(i=>Date.parse(i.date)>=age&&Date.parse(i.date)<=Date.now()).map(i=>({id:i.id,title:i.title,url:i.url,published:i.date,source:"OIB reviewed · "+i.source,region:i.countries.length===1?(byCode(i.countries[0])?.region??"Global"):"Global",category:i.topic,countries:i.countries,scopeTags:relevanceTags({title:i.title,topic:i.topic,summary:i.summary,countries:i.countries})}))).slice(0,50):live;
 return {items:retained,checkedAt:new Date().toISOString(),sources:results.map(({id,ok})=>({id,ok})),refreshSeconds:300,fallback};
},["oib-public-news-v9-scoped"],{revalidate:300});
export type NewsPayload=Awaited<ReturnType<typeof newsFeed>>;
