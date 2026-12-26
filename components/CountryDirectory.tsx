"use client";
import { useState } from "react";
import Link from "next/link";
import OIBGlobe from "@/components/OIBGlobe";

import { Search } from "lucide-react";
import { searchCountries,regions,countryHref } from "@/lib/countries";
export default function CountryDirectory({initialQuery="",initialRegion="All regions"}:{initialQuery?:string;initialRegion?:string}){
 const [query,setQuery]=useState(initialQuery);const [region,setRegion]=useState(initialRegion);const filtered=searchCountries(query,region);
 return <><div className="directory-controls"><label className="directory-search"><Search size={19}/><input aria-label="Search countries" placeholder="Search by country name or ISO code" value={query} onChange={e=>setQuery(e.target.value)}/></label><select aria-label="Filter by region" value={region} onChange={e=>setRegion(e.target.value)}><option>All regions</option>{regions.map(r=><option key={r}>{r}</option>)}</select><button className="secondary-btn" onClick={()=>{setQuery("");setRegion("All regions");}}>Clear</button></div><p className="directory-count" aria-live="polite">{filtered.length} of 195 countries</p><div className="country-grid">{filtered.map(c=><Link className="country-card" href={countryHref(c.code)} key={c.code}><span className="country-code">{c.code}</span><div><strong>{c.name}</strong><small>{c.region}</small></div><OIBGlobe country={c.code}/></Link>)}</div>{!filtered.length&&<div className="panel empty-feed"><b>No countries match your search.</b><p>Try another name or clear the regional filter.</p></div>}</>;
}
