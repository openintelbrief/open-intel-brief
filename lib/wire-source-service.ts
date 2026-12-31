import {unstable_cache} from "next/cache";
import {feedSources,mediaFeedSources,parseNews,type NewsItem} from "./feed-parsers";
import {additionalWireSources} from "./wire-extra-sources";
import {originalPublisherPublications} from "./wire-publisher";
const rapidSources=[...mediaFeedSources.filter(s=>s.id!=="globalvoices"),...feedSources,...additionalWireSources];
export type WireSourceHealth={checkedAt:string;responding:number;total:number};
export type WirePublisherSnapshot={items:NewsItem[];sourceHealth:WireSourceHealth};
// Cache the completed upstream collection (including actual collection time and source coverage).
// The existing five-minute production cron and foreground minute polling share this collector.
export const breakingPublisherSnapshot=unstable_cache(async():Promise<WirePublisherSnapshot>=>{
 const batches=await Promise.all(rapidSources.map(async s=>{
  try{const r=await fetch(s.url,{cache:"no-store",signal:AbortSignal.timeout(6000),headers:{Accept:"application/rss+xml, application/atom+xml, application/xml, text/xml","User-Agent":"OpenIntelBrief/1.0 (public source reader)"}});
   if(!r.ok)return {ok:false,items:[] as NewsItem[]};const body=await r.text();
   if(body.length>3_000_000||!/<(?:rss|feed|rdf:RDF)\b/i.test(body))return {ok:false,items:[] as NewsItem[]};
   return {ok:true,items:parseNews(body,s,Date.now(),true)};
  }catch{return {ok:false,items:[] as NewsItem[]};}
 }));
 // Reject a total collection outage rather than caching an empty replacement. Next's
 // stale-while-revalidate cache can retain the last successful snapshot and timestamp.
 if(!batches.some(b=>b.ok))throw new Error("All Live Wire publisher sources unavailable");
 return {items:originalPublisherPublications(batches.flatMap(b=>b.items)),sourceHealth:{checkedAt:new Date().toISOString(),responding:batches.filter(b=>b.ok).length,total:batches.length}};
},["oib-breaking-publisher-wire-v8"],{revalidate:60});
export async function breakingPublisherFeed(){return (await breakingPublisherSnapshot()).items;}
