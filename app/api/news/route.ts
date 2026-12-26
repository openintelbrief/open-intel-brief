import {NextResponse} from "next/server";
import {newsFeed} from "@/lib/news-service";
export const revalidate=300;
export async function GET(){const d=await newsFeed();return NextResponse.json(d,{headers:{"Cache-Control":d.items.length&&!d.fallback?"public, s-maxage=300, stale-while-revalidate=300":"no-store"}});}
