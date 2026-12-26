import {NextResponse} from "next/server";
import {parseKev} from "@/lib/feed-parsers";
export const revalidate=3600;
export async function GET(){
 try{
  const r=await fetch("https://raw.githubusercontent.com/cisagov/kev-data/develop/known_exploited_vulnerabilities.json",{next:{revalidate:3600},signal:AbortSignal.timeout(9000)});
  if(!r.ok)throw Error("Source unavailable");
  return NextResponse.json({state:"reported",...parseKev(await r.json())},{headers:{"Cache-Control":"public, s-maxage=3600, stale-while-revalidate=3600"}});
 }catch{return NextResponse.json({state:"unavailable"},{headers:{"Cache-Control":"no-store"}});}
}
