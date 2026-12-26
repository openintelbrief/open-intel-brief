import { NextResponse } from "next/server";
import { byCode } from "@/lib/countries";
import { wbMetrics,wbMetric } from "@/lib/intel";
import {refugeeMetric} from "@/lib/unhcr";
import {automaticFuel} from "@/lib/auto-fuel";
import { parseSeries } from "@/lib/indicators";
export const revalidate=3600;
export async function GET(_request:Request,{params}:{params:Promise<{code:string}>}){
 const country=byCode((await params).code);
 if(!country)return NextResponse.json({error:"Unknown country"},{status:404});
 const [metrics,fuel,refugees]=await Promise.all([Promise.all(wbMetrics.map(async m=>{
  try{
   const r=await fetch("https://api.worldbank.org/v2/country/"+country.code.toLowerCase()+"/indicator/"+m.id+"?format=json&source=2&per_page=100&date=1960:"+new Date().getUTCFullYear(),{next:{revalidate:3600},signal:AbortSignal.timeout(8500)});
   if(!r.ok)throw new Error("Upstream unavailable");
   const s=parseSeries(m.id,await r.json());
   return wbMetric(m,country.code,s.points.filter(p=>p.status!=="F").map(p=>({period:String(p.year),value:p.value})),s.state==="error");
  }catch{return wbMetric(m,country.code,[],true);}
 })),automaticFuel(country.code),refugeeMetric(country.code)]);
 return NextResponse.json({country:country.code,metrics:[...metrics,...fuel.metrics,...refugees],feedErrors:fuel.failed,retrievedAt:new Date().toISOString()},{headers:{"Cache-Control":([...metrics,...refugees].some(m=>m.state==="error")||fuel.failed.length)?"no-store":"public, s-maxage=3600, stale-while-revalidate=3600"}});
}
