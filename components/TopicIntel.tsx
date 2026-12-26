"use client";
import OIBGlobe from "@/components/OIBGlobe";
import {hormuzMarker} from "@/lib/location-markers";
import {useState} from "react";
import {countries} from "@/lib/countries";
import CountryIntelDashboard,{IntelCard} from "./CountryIntelDashboard";
import {hormuz} from "@/lib/intel-snapshots";
import type {Domain,IntelMetric} from "@/lib/intel";
export default function TopicIntel({domain,initial="AU",hormuzPage=false,initialMetrics,hideIncidents=false}:{domain:Domain;initial?:string;hormuzPage?:boolean;initialMetrics?:IntelMetric[];hideIncidents?:boolean}){
 const [code,setCode]=useState(initial);
 return <>{hormuzPage&&<section className="panel intel-domain"><div className="panel-head"><h2>Historical maritime oil flows</h2><span className="status status-normal">Historical baseline</span></div><div className="intel-grid"><IntelCard metric={hormuz} markers={[hormuzMarker]}/><article className="intel-metric"><h3>Alternative export routes</h3><p className="intel-note">Saudi Arabia and the UAE have export infrastructure that bypasses the strait. Published historical route analysis is available from EIA.</p><p className="intel-note">Current throughput, wartime utilisation, and spare capacity are not verified or connected.</p><a className="text-link intel-source" href={hormuz.href} target="_blank" rel="noreferrer">EIA chokepoint analysis <OIBGlobe markers={[hormuzMarker]}/></a></article></div></section>}<div className="section-heading intel-topic-picker"><label className="time-range">Select country <select value={code} onChange={e=>setCode(e.target.value)}>{[...countries].sort((a,b)=>a.name.localeCompare(b.name)).map(c=><option value={c.code} key={c.code}>{c.name}</option>)}</select></label><a className="text-link" href={"/countries/"+code.toLowerCase()}>Full country dashboard <OIBGlobe country={code}/></a></div><CountryIntelDashboard key={code} code={code} domain={domain} hideIncidents={hideIncidents} initialMetrics={code===initial?initialMetrics:undefined}/></>;
}
