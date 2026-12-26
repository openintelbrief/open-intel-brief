"use client";
import {useState,useEffect} from "react";
import {geoNaturalEarth1,geoPath,geoGraticule10} from "d3-geo";
import {feature} from "topojson-client";
import type {Topology,GeometryCollection} from "topojson-specification";
import atlas from "world-atlas/countries-50m.json";
import type {NewsItem} from "@/lib/feed-parsers";
import {countryPoints} from "@/lib/country-points";
import {byCode} from "@/lib/countries";
import ReportTimestamp from "@/components/ReportTimestamp";
const W=960,H=490;
const projection=geoNaturalEarth1().fitExtent([[12,12],[W-12,H-12]],{type:"Sphere"});
const path=geoPath(projection);
const geography=feature(atlas as unknown as Topology,atlas.objects.countries as unknown as GeometryCollection<{name:string}>);
const land=geography.features.map(f=>path(f)??"");
export default function NavalHistoryMap({reports=[],asOf}:{reports?:NewsItem[];asOf:string}){
 const [selected,setSelected]=useState<string|null>(null);
 const [now,setNow]=useState(Date.parse(asOf));
 useEffect(()=>{setNow(Date.now());const timer=setInterval(()=>setNow(Date.now()),60_000);return()=>clearInterval(timer);},[asOf]);
 const recent=reports.filter(r=>{const age=now-Date.parse(r.published);return age>=0&&age<=28*86400000;});
 const byCountry=[...new Set(recent.flatMap(r=>r.countries??[]))].filter(c=>countryPoints[c]).map(c=>({name:byCode(c)?.name??c,p:countryPoints[c],items:recent.filter(r=>r.countries?.includes(c))}));
 const groups=byCountry;
 const policyRows=selected?byCountry.find(g=>g.name===selected)?.items??[]:recent;
 return <section className="panel naval-history-map"><div className="panel-head"><h2>World maritime reporting map</h2><span className="status">Last 28 days</span></div>
 <p className="source-note">Country-level subjects of recent maritime security, trade, policy and industrial reporting. Markers show report coverage, not vessel dispositions. Dates may be index times rather than publication times. Older reports are excluded.</p>
 <div className="naval-map-wrap"><svg viewBox={`0 0 ${W} ${H}`} role="group" aria-label="Map of recent maritime reporting by country"><path d={path({type:"Sphere"})??""} fill="#111c15" stroke="#4d624b"/><path d={path(geoGraticule10())??""} fill="none" stroke="#354738" strokeWidth=".65"/>{land.map((d,i)=><path key={i} d={d} fill="#253529" stroke="#63765b" strokeWidth=".65"/>)}{groups.map(r=>{const [x,y]=projection(r.p)!;return <g key={r.name} role="button" tabIndex={0} aria-pressed={selected===r.name} aria-label={r.name+": "+r.items.length+" reports"} onClick={()=>setSelected(r.name===selected?null:r.name)} onKeyDown={e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();setSelected(r.name===selected?null:r.name);}}} style={{cursor:"pointer"}}><circle cx={x} cy={y} r="17" fill="#62c5bd33" stroke="#62c5bd" strokeWidth={selected===r.name?3:1.5}/><text x={x} y={y+4} textAnchor="middle" fill="#9ce6df" fontSize="12" fontWeight="bold">{r.items.length}</text><title>{r.name} · recent maritime reports</title></g>})}</svg></div>
 <div className="naval-region-controls"><button className={"secondary-btn "+(!selected?"incident-tab-active":"")} onClick={()=>setSelected(null)}>All countries</button>{groups.map(r=><button key={r.name} className={"secondary-btn "+(selected===r.name?"incident-tab-active":"")} onClick={()=>setSelected(r.name===selected?null:r.name)}>{r.name} · {r.items.length}</button>)}</div>
 {policyRows.length?<div className="naval-map-records">{policyRows.map(e=><div key={e.url}><strong>{e.title}</strong><small><ReportTimestamp date={e.published} kind={e.dateType??"reported"}/> · <a href={e.url} target="_blank" rel="noreferrer">{e.source}</a></small></div>)}</div>:<p>No eligible recent reports in this selection. Coverage may be incomplete.</p>}</section>;
}
