import {NextResponse} from "next/server";
import {currencyByCode} from "@/lib/currencies";
import {fallbackWdi} from "@/lib/wdi-fallback";
import {parseSeries} from "@/lib/indicators";
export const revalidate=86400;
export async function GET(_request:Request,{params}:{params:Promise<{code:string}>}){
 const currency=currencyByCode((await params).code);if(!currency)return NextResponse.json({error:"Unsupported currency"},{status:404});
 if(currency.id==="USD")return NextResponse.json({currency:"USD",state:"identity",points:[]});
 try{
  const r=await fetch("https://api.worldbank.org/v2/country/"+currency.country.toLowerCase()+"/indicator/PA.NUS.FCRF?format=json&source=2&per_page=100&date=1960:"+new Date().getUTCFullYear(),{next:{revalidate:86400},signal:AbortSignal.timeout(8500)});
  if(!r.ok)throw Error();
  const raw=parseSeries("PA.NUS.FCRF",await r.json());const s=raw.state==="error"?(fallbackWdi("PA.NUS.FCRF",currency.country)??raw):raw;
  return NextResponse.json({currency:currency.id,state:s.state,snapshot:s.snapshot,points:s.points.filter(p=>p.value>0&&p.status!=="F"),source:"World Bank / IMF official exchange rate (period average)"},{headers:{"Cache-Control":s.state==="available"&&!s.snapshot?"public, s-maxage=86400, stale-while-revalidate=86400":"no-store"}});
 }catch{const s=fallbackWdi("PA.NUS.FCRF",currency.country);return NextResponse.json({currency:currency.id,state:s?.state??"error",snapshot:s?.snapshot,points:s?.points.filter(p=>p.value>0)??[]},{headers:{"Cache-Control":"no-store"}});}
}
