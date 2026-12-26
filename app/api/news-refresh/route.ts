import {NextResponse} from "next/server";
import {newsFeed} from "@/lib/news-service";
export const dynamic="force-dynamic";
export const maxDuration=30;
export async function GET(request:Request){
 const secret=process.env.CRON_SECRET;
 if(secret&&request.headers.get("authorization")!=="Bearer "+secret)return NextResponse.json({error:"Unauthorized"},{status:401});
 const data=await newsFeed();
 return NextResponse.json({checkedAt:data.checkedAt,items:data.items.length,responding:data.sources.filter(s=>s.ok).length,total:data.sources.length},{headers:{"Cache-Control":"no-store"}});
}
