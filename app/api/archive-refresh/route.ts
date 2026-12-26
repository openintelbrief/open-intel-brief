import {NextResponse} from "next/server";
import {incidentFeed} from "@/lib/incident-service";
import {refreshArchive} from "@/lib/archive-service";
export const dynamic="force-dynamic";
export const maxDuration=60;
// The refresh is public read-only unless a CRON_SECRET is configured; persistent archive
// writes require that secret. Vercel's scheduler supplies the Authorization header.
export async function GET(request:Request){
 const secret=process.env.CRON_SECRET;
 if(secret&&request.headers.get("authorization")!=="Bearer "+secret)return NextResponse.json({error:"Unauthorized"},{status:401});
 const [result,incidents]=await Promise.all([refreshArchive(),incidentFeed().catch(()=>null)]);
 return NextResponse.json({...result,incidentSources:incidents?.sources??[]},{status:result.archive.status==="unavailable"?503:200,headers:{"Cache-Control":"no-store"}});
}
