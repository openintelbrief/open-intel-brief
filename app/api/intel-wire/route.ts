import {NextResponse} from "next/server";
import {publishedIntelWire} from "@/lib/intel-wire";
import {breakingPublisherSnapshot} from "@/lib/wire-source-service";
export const dynamic="force-dynamic";
export async function GET(){
 const snapshot=await breakingPublisherSnapshot().catch(()=>null);
 const now=Date.now();
 return NextResponse.json({items:publishedIntelWire(now,snapshot?.items??[]),checkedAt:new Date(now).toISOString(),sourceHealth:snapshot?.sourceHealth??null},{headers:{"Cache-Control":"public, max-age=0, s-maxage=30, must-revalidate"}});
}
