"use client";
import {useMemo,useState} from "react";
import {geoNaturalEarth1,geoAzimuthalEquidistant,geoPath,geoGraticule10} from "d3-geo";
import {feature} from "topojson-client";
import type {Topology,GeometryCollection} from "topojson-specification";
import atlas from "world-atlas/countries-50m.json";
import {byNumeric,byCode} from "@/lib/countries";
import {countryPoints} from "@/lib/country-points";
import {advisoryRegions,advisoryScopeRelation} from "@/lib/advisory-geography";
import {advisorySources,dateState,type Advisory} from "@/lib/transport-advisories";
import type {TransportPayload} from "@/lib/transport-advisory-service";
const world=feature(atlas as unknown as Topology,atlas.objects.countries as unknown as GeometryCollection<{name:string}>);
export default function AdvisoryMap({data,code,codes,focusCode,scopeLabel}:{data:TransportPayload;code?:string;codes?:readonly string[];focusCode?:string;scopeLabel?:string}){
 const [kind,setKind]=useState("all"),[selected,setSelected]=useState("");
 const today=data.checkedAt.slice(0,10),country=code?byCode(code):undefined;
 const scope=codes?.length?codes:code?[code]:[];
 const rows=data.items.filter(i=>dateState(i,today)==="listed"&&(!scope.length||advisoryScopeRelation(i,scope))&&(kind==="all"||i.source===kind));
 const groups=Object.entries(rows.reduce<Record<string,Advisory[]>>((acc,i)=>{(acc[i.region]??=[]).push(i);return acc},{})).filter(([r])=>advisoryRegions[r]);
 const centerCode=focusCode??code??scope[0];
 const center=centerCode?countryPoints[centerCode]:undefined;
 const multi=scope.length>1;
 const width=900,height=center?450:475;
 const {projection,shapes,graticule}=useMemo(()=>{
 const projection=center?geoAzimuthalEquidistant().rotate([-center[0],-center[1]]).scale(multi?420:690).translate([width/2,height/2]).clipAngle(83):geoNaturalEarth1().fitExtent([[12,12],[width-12,height-12]],{type:"Sphere"});
 const path=geoPath(projection);
 return {projection,path,shapes:world.features.map((f,k)=>({key:k,d:path(f)??"",code:byNumeric(f.id)?.code})),graticule:path(geoGraticule10())??""};
 },[center,width,height,multi]);
 const point=(r:string)=>projection(advisoryRegions[r].point);
 const shown=selected&&groups.some(([r])=>r===selected)?groups.filter(([r])=>r===selected):groups;
 return <div className="advisory-map"><div className="map-canvas"><svg viewBox={`0 0 ${width} ${height}`} role="group" aria-label={scopeLabel?scopeLabel+" civilian advisory map":country?country.name+" and surrounding region advisory map":"Global civilian advisory map"} style={{width:"100%",display:"block"}}>
 <rect width={width} height={height} className="map-ocean"/><path d={graticule} className="map-graticule"/>
 {shapes.map(s=><path key={s.key} d={s.d} className="map-land" style={s.code&&scope.includes(s.code)?{fill:"#536b49",stroke:"#d0dd9c"}:undefined}/>)}
 {groups.map(([r,items])=>{const p=point(r);if(!p||p[0]<0||p[0]>width||p[1]<0||p[1]>height)return null;const aviation=items.some(i=>i.source==="easa"),maritime=items.some(i=>i.source==="marad"),active=selected===r;return <g key={r} role="button" tabIndex={0} aria-label={r+"; "+items.length+" advisory references"} aria-pressed={active} onClick={()=>setSelected(active?"":r)} onKeyDown={e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();setSelected(active?"":r)}}} transform={`translate(${p[0]},${p[1]})`} style={{cursor:"pointer"}}><circle r={17} fill="transparent"/><circle r="11" fill="#15211b" stroke={active?"#fff1b6":aviation?"#d3b56e":"#68c8c2"} strokeWidth="2"/><text y="4" textAnchor="middle" fill={aviation?"#e8cc82":"#8edbd4"} fontSize="10" fontWeight="bold">{aviation&&maritime?"A/M":aviation?"A":"M"}</text><title>{r} · {items.length} references · schematic region</title></g>})}
 </svg></div>
 <div className="map-tools"><label>Advisory type <select value={kind} onChange={e=>{setKind(e.target.value);setSelected("")}}><option value="all">All sources</option><option value="easa">Aviation</option><option value="marad">Maritime</option></select></label><label>Region <select value={selected} onChange={e=>setSelected(e.target.value)}><option value="">All listed regions</option>{groups.map(([r])=><option key={r}>{r}</option>)}</select></label></div>
 <p className="source-note disclosure-status">A = aviation · M = maritime · regional references, not restriction boundaries.</p><details className="disclosure-note"><summary>Map limitations</summary><p className="source-note">Markers identify broad areas only, not notice boundaries, active restriction zones or military activity. {scopeLabel?"Regional context does not establish applicability to every country in this watch.":country?"Regional context does not establish applicability to "+country.name+".":""}</p></details>
 {shown.length?shown.map(([r,list])=><details className="brief-card" key={r} open={!!selected||scope.length>0}><summary className="brief-headline"><strong>{r}</strong><small>{list.length} references{scope.length?" · "+(list.some(i=>advisoryScopeRelation(i,scope)==="named")?"Country named":"Regional context only"):""}</small></summary><div className="brief-expanded">{list.map(i=><div className="region-row" key={i.source+i.id}><div className="region-info"><b>{advisorySources[i.source].kind} · {i.id}</b><small>{i.revised?"Revised "+i.revised:"Effective "+i.issued} · listed expiry {i.until} (date precision)</small><small>{data.sources.find(s=>s.source===i.source)?.ok?"Provider-listed · checked "+data.checkedAt.slice(0,16).replace("T"," ")+" UTC":"Retained "+data.snapshotDate+" · current status unverified"}</small></div><a className="text-link" href={advisorySources[i.source].url} target="_blank" rel="noreferrer">Official source</a></div>)}</div></details>):<p className="source-note">No matching advisory references in the connected lists. This is a coverage gap, not an all-clear.</p>}
 </div>;
}
