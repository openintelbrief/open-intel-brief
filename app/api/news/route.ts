import {NextResponse} from "next/server";
import {feedSources,parseNews,dedupeNews} from "@/lib/feed-parsers";
export const revalidate=300;
export async function GET(){
 const results=await Promise.all(feedSources.map(async source=>{
  try{
   const r=await fetch(source.url,{next:{revalidate:300},signal:AbortSignal.timeout(7500),headers:{Accept:"application/rss+xml, application/atom+xml, application/xml, text/xml, */*","User-Agent":"OpenIntelBrief/1.0 (public source reader)"}});
   if(!r.ok)throw Error("Feed unavailable");
   const body=await r.text();if(body.length>3_000_000)throw Error("Feed too large");
   return {id:source.id,ok:true,items:parseNews(body,source)};
  }catch{return {id:source.id,ok:false,items:[]};}
 }));
 const items=dedupeNews(results.flatMap(r=>r.items)).slice(0,200);
 return NextResponse.json({items,checkedAt:new Date().toISOString(),sources:results.map(({id,ok})=>({id,ok})),refreshSeconds:300},{headers:{"Cache-Control":items.length?"public, s-maxage=300, stale-while-revalidate=300":"no-store"}});
}
