import { NextResponse } from "next/server";
import { byCode } from "@/lib/countries";
import { wbMetrics,wbMetric } from "@/lib/intel";
import {refugeeMetric} from "@/lib/unhcr";
import {expandedCoverage} from "@/lib/expanded-coverage";
import {automaticFuel} from "@/lib/auto-fuel";
import {fallbackWdi} from "@/lib/wdi-fallback";
import { parseSeries } from "@/lib/indicators";
export const revalidate=3600;
export async function GET(_request:Request,{params}:{params:Promise<{code:string}>}){
 const country=byCode((await params).code);
 if(!country)return NextResponse.json({error:"Unknown country"},{status:404});
 const fallback=(m:typeof wbMetrics[number])=>{const s=fallbackWdi(m.id,country.code);const metric=wbMetric(m,country.code,s?.points.map(p=>({period:String(p.year),value:p.value}))??[],!s);return s?{...metric,mode:"snapshot" as const,note:metric.note+" Dated World Bank observations retrieved "+s.snapshot+"; automatic feed unavailable."}:metric;};
 const [metrics,fuel,refugees,expanded]=await Promise.all([Promise.all(wbMetrics.map(async m=>{
  try{
   const r=await fetch("https://api.worldbank.org/v2/country/"+country.code.toLowerCase()+"/indicator/"+m.id+"?format=json&source=2&per_page=100&date=1960:"+new Date().getUTCFullYear(),{next:{revalidate:3600},signal:AbortSignal.timeout(8500)});
   if(!r.ok)throw new Error("Upstream unavailable");
   const s=parseSeries(m.id,await r.json());
   if(s.state!=="available"&&fallbackWdi(m.id,country.code))return fallback(m);
   if(s.state==="error")return fallback(m);
   return wbMetric(m,country.code,s.points.filter(p=>p.status!=="F").map(p=>({period:String(p.year),value:p.value})),false);
  }catch{return fallback(m);}
 })),automaticFuel(country.code),refugeeMetric(country.code),expandedCoverage(country.code)]);
 return NextResponse.json({country:country.code,metrics:[...metrics,...fuel.metrics,...expanded.metrics,...refugees],feedErrors:[...fuel.failed,...expanded.failed],retrievedAt:new Date().toISOString()},{headers:{"Cache-Control":([...metrics,...refugees].some(m=>m.state==="error"||m.mode==="snapshot")||fuel.failed.length||expanded.failed.length)?"no-store":"public, s-maxage=3600, stale-while-revalidate=3600"}});
}
