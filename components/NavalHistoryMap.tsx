"use client";
import {useState} from "react";
import {geoNaturalEarth1,geoPath,geoGraticule10} from "d3-geo";
import {feature} from "topojson-client";
import type {Topology,GeometryCollection} from "topojson-specification";
import atlas from "world-atlas/countries-50m.json";
import type {NavalEngagement} from "@/lib/naval-register";
import type {NewsItem} from "@/lib/feed-parsers";
import {countryPoints} from "@/lib/country-points";
import {byCode} from "@/lib/countries";
import ReportTimestamp from "@/components/ReportTimestamp";
const W=960,H=490;
const projection=geoNaturalEarth1().fitExtent([[12,12],[W-12,H-12]],{type:"Sphere"});
const path=geoPath(projection);
const geography=feature(atlas as unknown as Topology,atlas.objects.countries as unknown as GeometryCollection<{name:string}>);
const land=geography.features.map(f=>path(f)??"");
const regions:Record<string,[number,number]>={"Indo-Pacific":[120,0],"East Asia":[120,35],"Vietnam":[108,12],"Türkiye":[35,39],"Middle East":[45,28],"Mediterranean":[16,35],"Europe":[20,52],"Indian Ocean":[77,-15],"North Atlantic":[-38,37],"Pacific":[-150,5],"Caribbean":[-72,19]};
export default function NavalHistoryMap({engagements,reports=[]}:{engagements:NavalEngagement[];reports?:NewsItem[]}){
 const [mode,setMode]=useState<"policy"|"archive">("archive");
 const [selected,setSelected]=useState<string|null>(null);
 const historical=mode==="archive";
 const byRegion=Object.entries(regions).map(([name,p])=>({name,p,items:engagements.filter(e=>e.region===name)})).filter(r=>r.items.length);
 const byCountry=[...new Set(reports.flatMap(r=>r.countries??[]))].filter(c=>countryPoints[c]).map(c=>({name:byCode(c)?.name??c,p:countryPoints[c],items:reports.filter(r=>r.countries?.includes(c))}));
 const groups=historical?byRegion:byCountry;
 const rows=selected?engagements.filter(e=>e.region===selected):engagements;
 const policyRows=selected?byCountry.find(g=>g.name===selected)?.items??[]:reports;
 function switchMode(next:"policy"|"archive"){setMode(next);setSelected(null);}
 return <section className="panel naval-history-map"><div className="panel-head"><h2>World maritime map</h2><span className="status">{historical?"Historical archive":"28-day reporting"}</span></div>
 <div className="naval-region-controls"><button className={"secondary-btn "+(historical?"incident-tab-active":"")} aria-pressed={historical} onClick={()=>switchMode("archive")}>Completed engagements</button><button className={"secondary-btn "+(!historical?"incident-tab-active":"")} aria-pressed={!historical} onClick={()=>switchMode("policy")}>Recent maritime policy · {reports.length}</button></div>
 <p className="source-note">{historical?"Broad regions of completed, publicly documented engagements and milestones. Select a region to see dated records; these are not last-known or current vessel positions.":"Country-level subjects of eligible reports from the last 28 days, not ship positions. Counts are source reports, not unique incidents. Dates may be index times rather than publication times."}</p>
 <div className="naval-map-wrap"><svg viewBox={`0 0 ${W} ${H}`} role="group" aria-label={historical?"Map of historical engagement regions":"Map of recent maritime policy reporting by country"}><path d={path({type:"Sphere"})??""} fill="#111c15" stroke="#4d624b"/><path d={path(geoGraticule10())??""} fill="none" stroke="#354738" strokeWidth=".65"/>{land.map((d,i)=><path key={i} d={d} fill="#253529" stroke="#63765b" strokeWidth=".65"/>)}{groups.map(r=>{const [x,y]=projection(r.p)!;return <g key={r.name} role="button" tabIndex={0} aria-pressed={selected===r.name} aria-label={r.name+": "+r.items.length+" reports"} onClick={()=>setSelected(r.name===selected?null:r.name)} onKeyDown={e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();setSelected(r.name===selected?null:r.name);}}} style={{cursor:"pointer"}}><circle cx={x} cy={y} r="17" fill={historical?"#d5ad6533":"#62c5bd33"} stroke={historical?"#d5ad65":"#62c5bd"} strokeWidth={selected===r.name?3:1.5}/><text x={x} y={y+4} textAnchor="middle" fill={historical?"#f1d79e":"#9ce6df"} fontSize="12" fontWeight="bold">{r.items.length}</text><title>{r.name} · {historical?"historical records":"recent policy reports"}</title></g>})}</svg></div>
 <div className="naval-region-controls"><button className={"secondary-btn "+(!selected?"incident-tab-active":"")} onClick={()=>setSelected(null)}>All {historical?"regions":"countries"}</button>{groups.map(r=><button key={r.name} className={"secondary-btn "+(selected===r.name?"incident-tab-active":"")} onClick={()=>setSelected(r.name===selected?null:r.name)}>{r.name} · {r.items.length}</button>)}</div>
 {historical?(rows.length?<div className="naval-map-records">{rows.map(e=><div key={e.id}><strong>{e.vessel}</strong><small>{e.region} · {e.month} · {e.kind} — <a href={e.url} target="_blank" rel="noreferrer">{e.source}</a></small></div>)}</div>:<p>No dated historical record for this selection.</p>):(policyRows.length?<div className="naval-map-records">{policyRows.map(e=><div key={e.url}><strong>{e.title}</strong><small><ReportTimestamp date={e.published} kind={e.dateType??"reported"}/> · <a href={e.url} target="_blank" rel="noreferrer">{e.source}</a></small></div>)}</div>:<p>No eligible recent reports in this selection. Coverage may be incomplete.</p>)}</section>;
}
