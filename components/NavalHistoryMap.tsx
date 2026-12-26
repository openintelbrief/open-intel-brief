"use client";
import {useState} from "react";
import {geoNaturalEarth1,geoPath,geoGraticule10} from "d3-geo";
import {feature} from "topojson-client";
import type {Topology,GeometryCollection} from "topojson-specification";
import atlas from "world-atlas/countries-50m.json";
import type {NavalEngagement} from "@/lib/naval-register";
const W=960,H=490;
const projection=geoNaturalEarth1().fitExtent([[12,12],[W-12,H-12]],{type:"Sphere"});
const path=geoPath(projection);
const geography=feature(atlas as unknown as Topology,atlas.objects.countries as unknown as GeometryCollection<{name:string}>);
const land=geography.features.map(f=>path(f)??"");
const regions:Record<string,[number,number]>={"Indo-Pacific":[120,0],"East Asia":[120,35],"Vietnam":[108,12],"Türkiye":[35,39],"Middle East":[45,28],"Mediterranean":[16,35],"Europe":[20,52],"Indian Ocean":[77,-15],"North Atlantic":[-38,37],"Pacific":[-150,5],"Caribbean":[-72,19]};
export default function NavalHistoryMap({engagements}:{engagements:NavalEngagement[]}){
 const [selected,setSelected]=useState<string|null>(null);
 const byRegion=Object.entries(regions).map(([name,p])=>({name,p,items:engagements.filter(e=>e.region===name)})).filter(r=>r.items.length);
 const active=selected?byRegion.find(r=>r.name===selected):undefined;
 const rows=active?active.items:engagements;
 return <section className="panel naval-history-map"><div className="panel-head"><h2>Historical maritime engagements map</h2><span className="status">Archive only</span></div><p className="source-note">Broad regions of completed, publicly documented engagements and milestones. Dates are event or confirmation months; markers do not represent last-known or current vessel positions. Select a region for its records. Vessels without a dated archive record are not mapped.</p>
 <div className="naval-map-wrap"><svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Map of historical engagement regions, not vessel locations"><path d={path({type:"Sphere"})??""} fill="#111c15" stroke="#4d624b"/><path d={path(geoGraticule10())??""} fill="none" stroke="#354738" strokeWidth=".65"/>{land.map((d,i)=><path key={i} d={d} fill="#253529" stroke="#63765b" strokeWidth=".65"/>)}{byRegion.map(r=>{const [x,y]=projection(r.p)!;return <g key={r.name} role="button" tabIndex={0} aria-label={r.name+": "+r.items.length+" historical records"} onClick={()=>setSelected(r.name===selected?null:r.name)} onKeyDown={e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();setSelected(r.name===selected?null:r.name);}}} style={{cursor:"pointer"}}><circle cx={x} cy={y} r="17" fill="#d5ad6533" stroke="#d5ad65" strokeWidth={selected===r.name?3:1.5}/><text x={x} y={y+4} textAnchor="middle" fill="#f1d79e" fontSize="12" fontWeight="bold">{r.items.length}</text><title>{r.name} · historical records</title></g>})}</svg></div>
 <div className="naval-region-controls"><button className={"secondary-btn "+(!selected?"incident-tab-active":"")} onClick={()=>setSelected(null)}>All regions</button>{byRegion.map(r=><button key={r.name} className={"secondary-btn "+(selected===r.name?"incident-tab-active":"")} onClick={()=>setSelected(r.name===selected?null:r.name)}>{r.name} · {r.items.length}</button>)}</div>
 {rows.length?<div className="naval-map-records">{rows.map(e=><div key={e.id}><strong>{e.vessel}</strong><small>{e.region} · {e.month} · {e.kind} — <a href={e.url} target="_blank" rel="noreferrer">{e.source}</a></small></div>)}</div>:<p>No dated historical record for this selection.</p>}</section>;
}
