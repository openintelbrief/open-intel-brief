import {NextResponse} from "next/server";
import {publicWarnings} from "@/lib/warning-service";
import {revalidateTag} from "next/cache";
export const dynamic="force-dynamic";
export const maxDuration=30;
export async function GET(request:Request){
 const secret=process.env.CRON_SECRET;
 if(!secret||request.headers.get("authorization")!=="Bearer "+secret)return NextResponse.json({error:"Unauthorized"},{status:401});
 revalidateTag("oib-public-warnings");
 const data=await publicWarnings();
 return NextResponse.json({checkedAt:data.checkedAt,responding:data.sources.filter(s=>s.ok).length,total:data.sources.length},{headers:{"Cache-Control":"no-store"}});
}
