import {NextResponse} from "next/server";
import {publicWarnings} from "@/lib/warning-service";
export const dynamic="force-dynamic";
export async function GET(){const d=await publicWarnings();return NextResponse.json(d,{headers:{"Cache-Control":"public, s-maxage=120, stale-while-revalidate=30"}});}
