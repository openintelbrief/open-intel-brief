"use client";
import {countryHeat,type BriefItem} from "@/lib/brief";
import {alertLevels} from "@/lib/alert-levels";
import {conflicts} from "@/lib/conflicts";
import {wireMapFeedTargets} from "@/lib/wire-map";
import {useWireItems} from "@/components/WireMapSync";
import { useMemo,useRef,useState } from "react";
import OIBGlobe from "@/components/OIBGlobe";
import Link from "next/link";
import { geoNaturalEarth1,geoPath,geoGraticule10 } from "d3-geo";
import { feature } from "topojson-client";
import type { Topology,GeometryCollection } from "topojson-specification";
import atlas from "world-atlas/countries-50m.json";
import { byNumeric,byCode,countryHref,countries,regions } from "@/lib/countries";
const width=960,height=510;
const projection=geoNaturalEarth1().fitExtent([[12,12],[width-12,height-12]],{type:"Sphere"});
const path=geoPath(projection);
const geo=feature(atlas as unknown as Topology,atlas.objects.countries as unknown as GeometryCollection<{name:string}>);
const parts=geo.features.map((f,i)=>({id:String(f.id??f.properties?.name??i),country:byNumeric(f.id),name:String(f.properties?.name??""),d:path(f)??"",center:path.centroid(f),area:path.area(f)}));
// Natural Earth can contain multiple geometries with the same ISO ID (e.g. Australia).
// Merge their paths into one accessible country target and use the largest part for zoom.
const grouped=new Map<string,typeof parts[number]>();
for(const [i,p] of parts.entries()){
  const key=p.country?.code??"other-"+i;
  const current=grouped.get(key);
  if(!current)grouped.set(key,{...p,id:key});
  else {
    const largest=p.area>current.area?p:current;
    grouped.set(key,{...largest,id:key,d:current.d+" "+p.d,area:current.area+p.area});
  }
}
const shapes=Array.from(grouped.values());
const small=shapes.filter(s=>s.country&&s.area<20&&Number.isFinite(s.center[0]));
const tv=projection([179.2,-8.5])!;
export default function WorldMapClient({items=[],asOf,nationalLevels,nationalBasis={}}:{items?:BriefItem[];asOf?:string;nationalLevels:Record<string,number|null>;nationalBasis?:Record<string,string>}){
  const [period,setPeriod]=useState(7);const heat=useMemo(()=>countryHeat(items,period,Date.parse(asOf??"1970-01-01")),[items,period,asOf]);
  const unratedColor="#505b54";
  // Muted NAL shades keep the map in the OIB terminal palette; the legend uses the exact same fills.
  const mapColors:Record<number,string>={1:"#6598c2",2:"#739e7c",3:"#c8aa55",4:"#d58e59",5:"#d66f70"};
  const color=(code:string)=>mapColors[nationalLevels[code]??0]??unratedColor;
  const description=(code:string,name:string)=>{const level=alertLevels.find(l=>l.level===nationalLevels[code]);return name+" · "+(level?"NAL "+level.level+" · "+level.label:"NAL unrated")+" · "+(heat[code]??0)+" matched reports"+(nationalBasis[code]?" · "+nationalBasis[code]:"");};
  const [selected,setSelected]=useState(""); const [region,setRegion]=useState("All regions"); const [zoom,setZoom]=useState(1); const [hover,setHover]=useState("");
  const optionsRef=useRef<HTMLDetailsElement>(null);
  const wireItems=useWireItems();
  const wireTargets=useMemo(()=>wireMapFeedTargets(wireItems),[wireItems]);
  const wireCountries=new Set(wireTargets.countryCodes);
  const wireConflicts=new Set(wireTargets.conflictSlugs);
  const showCode=(code:string)=>region==="All regions"||byCode(code)?.region===region;
  const country=byCode(selected);
  const center=useMemo(()=>selected==="TV"?tv:shapes.find(s=>s.country?.code===selected)?.center??[width/2,height/2],[selected]);
  const cx=Number.isFinite(center[0])?center[0]:width/2,cy=Number.isFinite(center[1])?center[1]:height/2;
  const vw=width/zoom,vh=height/zoom, x=Math.max(0,Math.min(width-vw,cx-vw/2)), y=Math.max(0,Math.min(height-vh,cy-vh/2));
  function select(code:string){setSelected(code);setHover("");if(code&&optionsRef.current)optionsRef.current.open=true;}
  return <section className="panel world-panel">
    <div className="panel-head"><h2>World situation map</h2><Link className="text-link" href="/countries">Country directory <OIBGlobe/></Link></div>
    <div className="heat-legend" style={{marginBottom:10}} aria-label="National Alert Level legend">{alertLevels.map(l=><span key={l.level}><i style={{background:mapColors[l.level]}}/>NAL {l.level} · {l.label}</span>)}<span><i style={{background:unratedColor}}/>Unrated</span></div>
    <p className="map-basis-note">Provisional NAL · Select a country to see confidence and evidence basis.</p>
    <div className="map-canvas"><svg viewBox={x+" "+y+" "+vw+" "+vh} role="group" aria-label="Interactive world map coloured by National Alert Level (NAL). Select a country shape or expand map controls to use the country selector."><path d={path({type:"Sphere"})??""} className="map-ocean"/><path d={path(geoGraticule10())??""} className="map-graticule"/>{shapes.map(s=>{const c=s.country;const filtered=c&&region!=="All regions"&&c.region!==region;return <path key={s.id} d={s.d} className={"map-land "+(c?"map-country ":"")+(c?.code===selected?"map-selected ":"")+(filtered?"map-muted ":"")} style={{fill:c?color(c.code):unratedColor}} onPointerEnter={()=>setHover(c?description(c.code,c.name):s.name)} onPointerLeave={()=>setHover("")} onClick={()=>{if(c&&!filtered)select(c.code);}} tabIndex={c&&!filtered?0:undefined} role={c&&!filtered?"button":undefined} aria-label={c&&!filtered?description(c.code,c.name):undefined} aria-pressed={c&&!filtered?c.code===selected:undefined} onKeyDown={e=>{if(c&&!filtered&&(e.key==="Enter"||e.key===" ")){e.preventDefault();select(c.code);}}}><title>{c?description(c.code,c.name):s.name}</title></path>})}{[...small.map(s=>({country:s.country!,center:s.center})),{country:byCode("TV")!,center:tv}].filter(s=>region==="All regions"||s.country.region===region).map(s=><circle key={"marker-"+s.country.code} cx={s.center[0]} cy={s.center[1]} r={3.5/zoom} className={"map-marker "+(s.country.code===selected?"map-selected":"")} style={{fill:color(s.country.code)}} onClick={()=>select(s.country.code)} onPointerEnter={()=>setHover(description(s.country.code,s.country.name))} onPointerLeave={()=>setHover("")}><title>{description(s.country.code,s.country.name)}</title></circle>)}{wireCountries.size>0&&<g className="map-wire-overlay" aria-hidden="true">{shapes.filter(s=>s.country&&wireCountries.has(s.country.code)&&showCode(s.country.code)).map(s=><path key={s.id} d={s.d} className="map-wire-outline"/>)}{[...small.map(s=>({country:s.country!,center:s.center})),{country:byCode("TV")!,center:tv}].filter(s=>wireCountries.has(s.country.code)&&showCode(s.country.code)).map(s=><circle key={"wire-"+s.country.code} cx={s.center[0]} cy={s.center[1]} r={6.5/zoom} className="map-wire-outline"/>)}</g>}{conflicts.filter(c=>region==="All regions"||byCode(c.code)?.region===region).map(c=>{const p=projection([...c.point] as [number,number]);if(!p)return null;return <a key={c.slug} href={c.href} aria-label={"Open "+c.name} className="conflict-pin" onPointerEnter={()=>setHover(c.name)} onPointerLeave={()=>setHover("")}><g transform={`translate(${p[0]},${p[1]}) scale(${1/zoom})`}><rect x="-10" y="-10" width="20" height="20" transform="rotate(45)" rx="2" fill="#321f18" stroke="#f0bd6b" strokeWidth="2"/><path d="M-5 0H5M0 -5V5" stroke="#f0bd6b" strokeWidth="2" className={wireConflicts.has(c.slug)?"map-wire-plus":undefined}/><title>{c.name} · regional reference, not live position{wireConflicts.has(c.slug)?" · current live-feed reference":""}</title></g></a>})}</svg><div className="map-hover" aria-live="polite">{hover||(country?description(country.code,country.name):"Select a country")}</div></div>
    <details className="disclosure-note map-options" ref={optionsRef}>
      <summary>Map controls, legend &amp; sources <small className="map-options-caption">· {period===1?"24 hours":period+" days"} · NAL colours</small></summary>
      <div className="map-tools"><label>Report window <select value={period} onChange={e=>setPeriod(Number(e.target.value))}><option value={1}>24 hours</option><option value={7}>7 days</option><option value={30}>30 days</option></select></label><label>Region <select value={region} onChange={e=>{setRegion(e.target.value);setSelected("");setZoom(1);}}><option>All regions</option>{regions.map(r=><option key={r}>{r}</option>)}</select></label><label>Country <select value={selected} onChange={e=>select(e.target.value)}><option value="">Select a country</option>{countries.filter(c=>region==="All regions"||c.region===region).map(c=><option key={c.code} value={c.code}>{c.name}</option>)}</select></label><div className="zoom-tools"><button aria-label="Zoom out" disabled={zoom===1} onClick={()=>setZoom(z=>Math.max(1,z-0.5))}>−</button><button aria-label="Zoom in" disabled={zoom===3} onClick={()=>setZoom(z=>Math.min(3,z+0.5))}>+</button><button onClick={()=>{setZoom(1);setRegion("All regions");setSelected("");}}>Reset</button></div></div>
    <div className="map-bottom"><div><div className="heat-legend"><span>◆ Conflict watch</span><span><i className="map-wire-legend"/> Live feed reference</span></div><small>Country fills reflect provisional NAL assessments; the report window changes counts only.</small></div>{country?<Link className="primary-link" href={countryHref(country.code)}>Open {country.name} dashboard <OIBGlobe country={country.code}/></Link>:<Link className="primary-link" href="/countries">Explore all 195 countries <OIBGlobe/></Link>}</div>
    <details className="disclosure-note"><summary>Map coverage &amp; sources</summary><p className="source-note">Country colours use the same OIB National Alert Level calculation as country dashboards, based on eligible reviewed evidence and the briefing assessment time. Unrated means insufficient eligible evidence, not NAL 1. Historical baseline-only ratings have very low confidence and do not establish current normal conditions. Hover or select a country for its NAL and matched report count. Report counts are not event totals or measures of completeness. Country mentions may not be incident locations. Diamonds are broad conflict watch references. Red outlines and conflict plus signs show broad references in the current live feed. They do not imply a threat rating or independently confirmed location. Check the report for its verification status.</p><p className="source-note">Boundary data: <a href="https://www.naturalearthdata.com/" target="_blank" rel="noreferrer">Natural Earth</a> via <a href="https://github.com/topojson/world-atlas" target="_blank" rel="noreferrer">World Atlas</a>. Simplified boundaries and small-state markers are for reference; not a position on disputed sovereignty.</p></details>
    </details>
  </section>;
}
