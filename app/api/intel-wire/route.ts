import {NextResponse} from "next/server";
import {publishedIntelWire} from "@/lib/intel-wire";
export const dynamic="force-dynamic";
export async function GET(){
 const now=Date.now();
 return NextResponse.json({items:publishedIntelWire(now),checkedAt:new Date(now).toISOString()},{headers:{"Cache-Control":"public, max-age=0, s-maxage=30, must-revalidate"}});
}
