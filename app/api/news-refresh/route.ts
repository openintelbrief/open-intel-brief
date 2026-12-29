import {NextResponse} from "next/server";
import {newsFeed} from "@/lib/news-service";
import {breakingPublisherSnapshot} from "@/lib/wire-source-service";
export const dynamic="force-dynamic";
export const maxDuration=30;
export async function GET(request:Request){
 const secret=process.env.CRON_SECRET;
 if(secret&&request.headers.get("authorization")!=="Bearer "+secret)return NextResponse.json({error:"Unauthorized"},{status:401});
 // Warm the Wire independently of site traffic using the existing scheduled invocation.
 const [data,wire]=await Promise.all([newsFeed(),breakingPublisherSnapshot()]);
 return NextResponse.json({checkedAt:data.checkedAt,items:data.items.length,responding:data.sources.filter(s=>s.ok).length,total:data.sources.length,wire:{...wire.sourceHealth,items:wire.items.length}},{headers:{"Cache-Control":"no-store"}});
}
