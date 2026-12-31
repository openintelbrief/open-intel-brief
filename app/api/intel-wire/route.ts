import {NextResponse} from "next/server";
import {presentLiveWire} from "@/lib/wire-presentation";
import {breakingPublisherSnapshot} from "@/lib/wire-source-service";
export const dynamic="force-dynamic";
export async function GET(){
 const snapshot=await breakingPublisherSnapshot().catch(()=>null);
 const now=Date.now();
 const wire=await presentLiveWire(now,snapshot?.items??[]);
 return NextResponse.json({...wire,checkedAt:new Date(now).toISOString(),sourceHealth:snapshot?.sourceHealth??null},{headers:{"Cache-Control":"public, max-age=0, s-maxage=30, must-revalidate"}});
}
