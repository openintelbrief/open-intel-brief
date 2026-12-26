import {NextResponse} from "next/server";
import {alertSnapshot} from "@/lib/alert";
import {byCode} from "@/lib/countries";
export const dynamic="force-dynamic";
export function GET(request:Request){
 const code=new URL(request.url).searchParams.get("country");
 const country=code?byCode(code):undefined;
 if(code&&!country)return NextResponse.json({error:"Unknown country"},{status:404});
 const now=Date.now();
 return NextResponse.json({global:alertSnapshot(now),country:country?alertSnapshot(now,country.code):null},{headers:{"Cache-Control":"public, max-age=60, s-maxage=300"}});
}
