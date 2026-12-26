import { NextResponse } from "next/server";
import { unstable_cache } from "next/cache";
import {parseAccounts,makeQuery,parsePosts,type SocialFeed} from "@/lib/social";
export const dynamic="force-dynamic";
const refreshSeconds=300;
export async function GET(){
 const token=process.env.X_BEARER_TOKEN;
 const accounts=parseAccounts(process.env.X_FEED_ACCOUNTS);
 if(process.env.X_FEED_ENABLED!=="true"||!token||!accounts.length){
  return NextResponse.json({state:"disabled",posts:[],checkedAt:null,refreshSeconds} satisfies SocialFeed,{headers:{"Cache-Control":"no-store"}});
 }
 try {
  // No visitors can change this publisher-controlled query. Cache upstream reads to limit paid usage.
  const params=new URLSearchParams({query:makeQuery(accounts),max_results:"10",sort_order:"recency","tweet.fields":"created_at,author_id,possibly_sensitive",expansions:"author_id","user.fields":"name,username"});
  const getBatch=unstable_cache(async()=>{
  const response=await fetch("https://api.x.com/2/tweets/search/recent?"+params.toString(),{
   headers:{Authorization:"Bearer "+token},cache:"no-store",signal:AbortSignal.timeout(9000)
  });
  if(!response.ok)throw new Error("X upstream unavailable");
  const data=await response.json();
  if(!data||typeof data!=="object"||!data.meta)throw new Error("Invalid X response");
  return {posts:parsePosts(data),checkedAt:new Date().toISOString()};
  },["oib-x-recent-v1",params.toString()],{revalidate:refreshSeconds});
  const batch=await getBatch();
  return NextResponse.json({state:"ready",...batch,refreshSeconds} satisfies SocialFeed,{headers:{"Cache-Control":"public, s-maxage=300, stale-while-revalidate=60"}});
 }catch{
  // Errors are not shared with visitors and secrets never enter a client response.
  return NextResponse.json({state:"unavailable",posts:[],checkedAt:new Date().toISOString(),refreshSeconds} satisfies SocialFeed,{headers:{"Cache-Control":"public, s-maxage=60"}});
 }
}
