import type {NewsItem} from "./feed-parsers.ts";
import {mergePublisherWire,type WireItem} from "./wire-publisher.ts";

// Editorial enrichment is optional. An unavailable or invalid review must not suppress
// the directly published, unverified feed, or promote raw reports to reviewed status.
type EditorialMerge=(now:number,leads:NewsItem[])=>WireItem[]|Promise<WireItem[]>;
async function reviewedMerge(now:number,leads:NewsItem[]){return (await import("./intel-wire.ts")).publishedIntelWire(now,leads);}
export async function presentLiveWire(now:number,leads:NewsItem[],enrich:EditorialMerge=reviewedMerge){
 try{return {items:await enrich(now,leads),editorialAvailable:true};}
 catch{return {items:mergePublisherWire(now,leads),editorialAvailable:false};}
}
