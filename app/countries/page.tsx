import type {Metadata} from "next";
import {regions} from "@/lib/countries";
import CountryDirectory from "@/components/CountryDirectory";
export const metadata:Metadata={title:"Country directory"};
export default async function CountriesPage({searchParams}:{searchParams:Promise<{q?:string|string[];region?:string|string[]}>}){
 const {q,region}=await searchParams; const selected=regions.find(r=>r===region)??"All regions";
 return <><div className="hero-row"><div><h1>Country directory</h1><p className="subtitle">195 country profiles — 193 UN members and two observer states.</p></div></div><CountryDirectory key={String(q)+selected} initialQuery={typeof q==="string"?q:""} initialRegion={selected}/></>;
}
