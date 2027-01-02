"use client";
import {useState,useEffect} from "react";
import {geoNaturalEarth1,geoPath,geoGraticule10} from "d3-geo";
import {feature} from "topojson-client";
import type {Topology,GeometryCollection} from "topojson-specification";
import atlas from "world-atlas/countries-50m.json";
import type {NewsItem} from "@/lib/feed-parsers";
import {countryPoints} from "@/lib/country-points";
import {byCode} from "@/lib/countries";
import {maritimeRegions,currentRegionalReports,type RegionalMaritimeReport} from "@/lib/maritime-regions";
import ReportTimestamp from "@/components/ReportTimestamp";
import type {NavalVessel} from "@/lib/naval-register";
const W=960,H=490;
const projection=geoNaturalEarth1().fitExtent([[12,12],[W-12,H-12]],{type:"Sphere"});
const path=geoPath(projection);
const geography=feature(atlas as unknown as Topology,atlas.objects.countries as unknown as GeometryCollection<{name:string}>);
const land=geography.features.map(f=>path(f)??"");
type Marker={id:string;name:string;p:readonly [number,number];count:number;regional:boolean};
type Layer="fleet"|"all"|"region"|"country";
type Health={advisoryResponded:boolean;indexResponding:number;indexTotal:number};
export default function NavalHistoryMap({reports=[],regionalReports=[],regionalHealth,vessels=[],asOf}:{reports?:NewsItem[];regionalReports?:RegionalMaritimeReport[];regionalHealth?:Health;vessels?:NavalVessel[];asOf:string}){
 const [selected,setSelected]=useState<string|null>(null),[layer,setLayer]=useState<Layer>(vessels.length?"fleet":"all"),[limit,setLimit]=useState(12);
 const [now,setNow]=useState(Date.parse(asOf));
 useEffect(()=>{setNow(Date.now());const timer=setInterval(()=>setNow(Date.now()),60_000);return()=>clearInterval(timer);},[asOf]);
 const recent=reports.filter(r=>{const age=now-Date.parse(r.published);return age>=0&&age<=28*86400000;});
 const regional=currentRegionalReports(regionalReports,now);
 const byCountry=[...new Set(recent.flatMap(r=>r.countries??[]))].filter(c=>countryPoints[c]).map(c=>({id:"country:"+c,name:byCode(c)?.name??c,p:countryPoints[c],count:recent.filter(r=>r.countries?.includes(c)).length,regional:false}));
 const byRegion=[...new Set(regional.map(r=>r.region))].map(r=>({id:"region:"+r,name:r,p:maritimeRegions[r],count:regional.filter(i=>i.region===r).length,regional:true}));
 const byFleet:Marker[]=[...new Set(vessels.map(v=>v.country))].filter(c=>countryPoints[c]).map(c=>({id:"fleet:"+c,name:byCode(c)?.name??c,p:countryPoints[c],count:vessels.filter(v=>v.country===c).length,regional:false})).sort((a,b)=>a.name.localeCompare(b.name));
 const fleetMode=layer==="fleet";
 const groups:Marker[]=fleetMode?byFleet:[...(layer==="region"?[]:byCountry),...(layer==="country"?[]:byRegion)];
 const active=selected&&groups.some(g=>g.id===selected)?selected:null;
 const select=(id:string|null)=>{setSelected(id===active?null:id);setLimit(12);};
 const fleetRows=vessels.filter(v=>!active||active==="fleet:"+v.country).sort((a,b)=>((byCode(a.country)?.name??a.country).localeCompare(byCode(b.country)?.name??b.country))||a.name.localeCompare(b.name));
 // Offset adjacent country labels to keep small European country markers individually selectable.
 // The anchor and any connector are geographic country references, never vessel locations.
 const plot=groups.map(r=>{const [x,y]=projection([r.p[0],r.p[1]])!;return {r,x,y,ax:x,ay:y};});
 if(fleetMode){for(let step=0;step<100;step++){for(let i=0;i<plot.length;i++)for(let j=0;j<i;j++){const a=plot[i],b=plot[j],dx=a.x-b.x,dy=a.y-b.y,dist=Math.hypot(dx,dy);if(dist>0&&dist<40){const m=(40-dist)/2,ux=dx/dist,uy=dy/dist;a.x+=ux*m;a.y+=uy*m;b.x-=ux*m;b.y-=uy*m;}}for(const p of plot){p.x=Math.max(24,Math.min(W-24,p.x+(p.ax-p.x)*0.035));p.y=Math.max(24,Math.min(H-24,p.y+(p.ay-p.y)*0.035));}}}
 const records=[
  ...(layer==="region"||active?.startsWith("region:")?[]:recent.filter(r=>!active||r.countries?.some(c=>"country:"+c===active)).map(r=>({id:r.url,title:r.title,date:r.published,kind:r.dateType??("reported" as const),source:r.source,url:r.url,label:"Country report"}))),
  ...(layer==="country"||active?.startsWith("country:")?[]:regional.filter(r=>!active||"region:"+r.region===active).map(r=>({id:r.id+"|"+r.region,title:r.title,date:r.date,kind:r.kind==="indexed"?"indexed" as const:"dated" as const,source:r.source,url:r.url,label:r.kind==="official-advisory"?"Official advisory":r.kind==="reviewed"?"Reviewed regional report":"Unreviewed regional index"})))
 ].sort((a,b)=>b.date.localeCompare(a.date));
 return <section className="panel naval-history-map"><div className="panel-head"><h2>{fleetMode?"Surface fleet register map":"World maritime reporting map"}</h2><span className="status">{fleetMode?`${vessels.length} register entries`:"Last 28 days"}</span></div>
 <div className="naval-region-controls">{([["fleet","Surface fleet"],["all","All reporting"],["region","Maritime regions"],["country","Country reports"]] as const).filter(([id])=>id!=="fleet"||vessels.length>0).map(([id,label])=><button key={id} className={"secondary-btn "+(layer===id?"incident-tab-active":"")} aria-pressed={layer===id} onClick={()=>{setLayer(id);setSelected(null);setLimit(12);}}>{label}</button>)}</div>
 <p className="source-note disclosure-status">{fleetMode?"● Fleet register entries by flag nation · select a marker to browse vessels. This is not a map of ship locations.":"◆ Regional reports · ● Country reports · not vessel positions."}</p><details className="disclosure-note"><summary>Map coverage</summary><p className="source-note">{fleetMode?"The numbered markers represent the country associated with each register identity, not ship positions or homeports. The register includes historical identities, class entries and carrier programmes alongside named vessels. Counts are not operational fleet counts.":"Amber diamonds: regional commercial maritime security and trade reports. Teal circles: country-level policy and security reporting. Fixed geographic reference markers count reports, not vessels or incident positions. Older reports expire after 28 days."}</p></details>
 {!fleetMode&&regionalHealth&&<p className="source-note">Regional sources: maritime advisories {regionalHealth.advisoryResponded?"responding":"unavailable · dated snapshot retained"} · {regionalHealth.indexResponding}/{regionalHealth.indexTotal} dedicated media queries responding · {byRegion.length} regions with recent reporting.</p>}
 <div className="naval-map-wrap"><svg viewBox={`0 0 ${W} ${H}`} role="group" aria-label={fleetMode?"Map of surface fleet register by flag nation":"Map of maritime reporting by region and country"}><path d={path({type:"Sphere"})??""} fill="#111c15" stroke="#4d624b"/><path d={path(geoGraticule10())??""} fill="none" stroke="#354738" strokeWidth=".65"/>{land.map((d,i)=><path key={i} d={d} fill="#253529" stroke="#63765b" strokeWidth=".65"/>)}{plot.map(({r,x,y,ax,ay})=>{return <g key={r.id} role="button" tabIndex={0} aria-pressed={active===r.id} aria-label={r.name+": "+r.count+(fleetMode?" register entries":" reports")} onClick={()=>select(r.id)} onKeyDown={e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();select(r.id);}}} style={{cursor:"pointer"}}>{fleetMode&&Math.hypot(x-ax,y-ay)>3&&<line x1={ax} y1={ay} x2={x} y2={y} stroke="#9f9464" strokeWidth="1.2"/>}{fleetMode?<circle cx={x} cy={y} r="17" fill="#34432c" stroke="#e7c780" strokeWidth={active===r.id?3.5:1.8}/>:r.regional?<path d={`M ${x} ${y-18} L ${x+18} ${y} L ${x} ${y+18} L ${x-18} ${y} Z`} fill="#55482a" stroke="#dfb267" strokeWidth={active===r.id?3:1.5}/>:<circle cx={x} cy={y} r="15" fill="#1b4a43" stroke="#62c5bd" strokeWidth={active===r.id?3:1.5}/>}<text x={x} y={y+4} textAnchor="middle" fill={fleetMode?"#f7e4b2":r.regional?"#f1d79e":"#9ce6df"} fontSize="12" fontWeight="bold">{r.count}</text><title>{r.name} · {r.count} {fleetMode?"register entries":"recent reports"}</title></g>})}</svg></div>
 <div className="naval-region-controls"><button className={"secondary-btn "+(!active?"incident-tab-active":"")} onClick={()=>select(null)}>{fleetMode?"All fleets":"All areas"}</button>{groups.map(r=><button key={r.id} className={"secondary-btn "+(active===r.id?"incident-tab-active":"")} onClick={()=>select(r.id)}>{r.name} · {r.count}</button>)}</div>
 {fleetMode?<><p className="source-note">{active?`${fleetRows.length} entries for ${groups.find(g=>g.id===active)?.name??"selected country"}`:`${fleetRows.length} register entries across ${byFleet.length} mapped countries`} · source-attributed identities, not current locations or readiness.</p><div className="naval-map-records">{fleetRows.slice(0,active?fleetRows.length:limit).map(v=><div key={v.id}><strong>{v.name}</strong><small>{byCode(v.country)?.name??v.country} · {v.className} · {v.kind} · <a href={v.url} target="_blank" rel="noreferrer">{v.source}</a></small></div>)}</div>{!active&&fleetRows.length>limit&&<button className="secondary-btn" onClick={()=>setLimit(v=>v+12)}>Show more fleet entries</button>}</>:records.length?<><div className="naval-map-records">{records.slice(0,limit).map(e=><div key={e.id}><strong>{e.title}</strong><small>{e.label} · <ReportTimestamp date={e.date} kind={e.kind}/> · <a href={e.url} target="_blank" rel="noreferrer">{e.source}</a></small></div>)}</div>{records.length>limit&&<button className="secondary-btn" onClick={()=>setLimit(v=>v+8)}>Show more reports</button>}</>:<p>No eligible recent reports in this selection. Coverage may be incomplete.</p>}</section>;
}
