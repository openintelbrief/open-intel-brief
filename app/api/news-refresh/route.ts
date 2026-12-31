import {NextResponse} from "next/server";
import {breakingPublisherSnapshot} from "@/lib/wire-source-service";
export const dynamic="force-dynamic";
export const maxDuration=30;
export async function GET(request:Request){
 const secret=process.env.CRON_SECRET;
 if(secret&&request.headers.get("authorization")!=="Bearer "+secret)return NextResponse.json({error:"Unauthorized"},{status:401});
 // Both branches run independently. A general-news or editorial failure does not
 // prevent the five-minute publisher collection from completing or reporting its health.
 const [news,wireResult]=await Promise.allSettled([import("@/lib/news-service").then(m=>m.newsFeed()),breakingPublisherSnapshot()]);
 const data=news.status==="fulfilled"?news.value:null,wire=wireResult.status==="fulfilled"?wireResult.value:null;
 return NextResponse.json({checkedAt:data?.checkedAt??null,items:data?.items.length??null,responding:data?.sources.filter(s=>s.ok).length??null,total:data?.sources.length??null,newsAvailable:!!data,wire:wire?{...wire.sourceHealth,items:wire.items.length}:null},{status:wire?200:503,headers:{"Cache-Control":"no-store"}});
}
