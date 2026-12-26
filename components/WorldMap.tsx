"use client";
import { useMemo,useState } from "react";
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
export default function WorldMap(){
  const [selected,setSelected]=useState(""); const [region,setRegion]=useState("All regions"); const [zoom,setZoom]=useState(1); const [hover,setHover]=useState("");
  const country=byCode(selected);
  const center=useMemo(()=>selected==="TV"?tv:shapes.find(s=>s.country?.code===selected)?.center??[width/2,height/2],[selected]);
  const cx=Number.isFinite(center[0])?center[0]:width/2,cy=Number.isFinite(center[1])?center[1]:height/2;
  const vw=width/zoom,vh=height/zoom, x=Math.max(0,Math.min(width-vw,cx-vw/2)), y=Math.max(0,Math.min(height-vh,cy-vh/2));
  function select(code:string){setSelected(code);setHover("");}
  return <section className="panel world-panel">
    <div className="panel-head"><h2>World situation map</h2><Link className="text-link" href="/countries">Country directory <OIBGlobe/></Link></div>
    <div className="map-tools"><label>Region <select value={region} onChange={e=>{setRegion(e.target.value);setSelected("");setZoom(1);}}><option>All regions</option>{regions.map(r=><option key={r}>{r}</option>)}</select></label><label>Country <select value={selected} onChange={e=>select(e.target.value)}><option value="">Select a country</option>{countries.filter(c=>region==="All regions"||c.region===region).map(c=><option key={c.code} value={c.code}>{c.name}</option>)}</select></label><div className="zoom-tools"><button aria-label="Zoom out" disabled={zoom===1} onClick={()=>setZoom(z=>Math.max(1,z-0.5))}>−</button><button aria-label="Zoom in" disabled={zoom===3} onClick={()=>setZoom(z=>Math.min(3,z+0.5))}>+</button><button onClick={()=>{setZoom(1);setRegion("All regions");setSelected("");}}>Reset</button></div></div>
    <div className="map-canvas"><svg viewBox={x+" "+y+" "+vw+" "+vh} role="group" aria-label="Interactive world map. Select a country shape or use the country selector."><path d={path({type:"Sphere"})??""} className="map-ocean"/><path d={path(geoGraticule10())??""} className="map-graticule"/>{shapes.map(s=>{const c=s.country;const filtered=c&&region!=="All regions"&&c.region!==region;return <path key={s.id} d={s.d} className={"map-land "+(c?"map-country ":"")+(c?.code===selected?"map-selected ":"")+(filtered?"map-muted ":"")} onPointerEnter={()=>setHover(c?.name??s.name)} onPointerLeave={()=>setHover("")} onClick={()=>{if(c&&!filtered)select(c.code);}} tabIndex={c&&!filtered?0:undefined} role={c&&!filtered?"button":undefined} aria-label={c&&!filtered?c.name:undefined} aria-pressed={c&&!filtered?c.code===selected:undefined} onKeyDown={e=>{if(c&&!filtered&&(e.key==="Enter"||e.key===" ")){e.preventDefault();select(c.code);}}}><title>{c?.name??s.name}</title></path>})}{[...small.map(s=>({country:s.country!,center:s.center})),{country:byCode("TV")!,center:tv}].filter(s=>region==="All regions"||s.country.region===region).map(s=><circle key={"marker-"+s.country.code} cx={s.center[0]} cy={s.center[1]} r={3.5/zoom} className={"map-marker "+(s.country.code===selected?"map-selected":"")} onClick={()=>select(s.country.code)} onPointerEnter={()=>setHover(s.country.name)} onPointerLeave={()=>setHover("")}><title>{s.country.name}</title></circle>)}</svg><div className="map-hover" aria-live="polite">{hover||country?.name||"Select a country"}</div></div>
    <div className="map-bottom"><div><span className="legend-dot"/> Country profile available <span className="legend-dot selected-dot"/> Selected <small>Map colours represent navigation only, not risk levels.</small></div>{country?<Link className="primary-link" href={countryHref(country.code)}>Open {country.name} dashboard <OIBGlobe country={country.code}/></Link>:<Link className="primary-link" href="/countries">Explore all 195 countries <OIBGlobe/></Link>}</div>
    <p className="source-note">Boundary data: <a href="https://www.naturalearthdata.com/" target="_blank" rel="noreferrer">Natural Earth</a> via <a href="https://github.com/topojson/world-atlas" target="_blank" rel="noreferrer">World Atlas</a>. Simplified boundaries and small-state markers are for reference; not a position on disputed sovereignty.</p>
  </section>;
}
