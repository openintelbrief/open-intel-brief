import { NextResponse } from "next/server";
import { byCode } from "@/lib/countries";
import {fallbackWdi} from "@/lib/wdi-fallback";
import { indicators,parseSeries,type EconomicResponse,type Series } from "@/lib/indicators";
export const revalidate=3600;
export async function GET(_request:Request,{params}:{params:Promise<{code:string}>}) {
  const country=byCode((await params).code);
  if(!country) return NextResponse.json({error:"Unknown country"},{status:404});
  const series=await Promise.all(indicators.map(async ({id}):Promise<Series>=>{
    if(country.code==="VA"&&id==="SP.POP.TOTL")return {id,state:"available",snapshot:"2026-12-26",source:"Vatican City State Governorate",href:"https://www.vaticanstate.va/en/state-and-government/general-informations/population.html",points:[{year:2024,value:882,status:""}]};
    try {
      const response=await fetch("https://api.worldbank.org/v2/country/"+country.code.toLowerCase()+"/indicator/"+id+"?format=json&source=2&per_page=100&date=1960:"+new Date().getUTCFullYear(),{next:{revalidate:3600},signal:AbortSignal.timeout(10000)});
      if(!response.ok) throw new Error("Upstream "+response.status);
      const s=parseSeries(id,await response.json());
      return s.state!=="available"?(fallbackWdi(id,country.code)??s):s;
    } catch {return fallbackWdi(id,country.code)??{id,points:[],state:"error"};}
  }));
  const data:EconomicResponse={country:country.code,retrievedAt:new Date().toISOString(),series};
  return NextResponse.json(data,{headers:{"Cache-Control":series.some(s=>s.state==="error"||s.snapshot)?"no-store":"public, s-maxage=3600, stale-while-revalidate=3600"}});
}
