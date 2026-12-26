import {NextResponse} from "next/server";
import {publicWarnings} from "@/lib/warning-service";
export const dynamic="force-dynamic";
export const maxDuration=30;
export async function GET(){const d=await publicWarnings();return NextResponse.json(d,{headers:{"Cache-Control":"public, s-maxage=45, stale-while-revalidate=15"}});}
