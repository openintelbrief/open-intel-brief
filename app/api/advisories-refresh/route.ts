import {NextResponse} from "next/server";
import {transportAdvisories} from "@/lib/transport-advisory-service";
export const dynamic="force-dynamic";
export const maxDuration=30;
export async function GET(request:Request){
 const secret=process.env.CRON_SECRET;
 if(secret&&request.headers.get("authorization")!=="Bearer "+secret)return NextResponse.json({error:"Unauthorized"},{status:401});
 const data=await transportAdvisories();
 return NextResponse.json({checkedAt:data.checkedAt,sources:data.sources,records:data.items.length},{status:data.sources.some(s=>s.ok)?200:503,headers:{"Cache-Control":"no-store"}});
}
