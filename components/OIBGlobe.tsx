import {countryMarker,regionMarker,globeXY,type LocationMarker} from "@/lib/location-markers";
type Props={country?:string;region?:string;markers?:LocationMarker[];context?:"country"|"region"|"headline"|"reference";size?:number};
export default function OIBGlobe({country,region,markers,context,size=28}:Props){
 const point=country?countryMarker(country):region?regionMarker(region):undefined;
 const pins=(markers??(point?[point]:[])).filter(p=>Number.isFinite(p.lon)&&Number.isFinite(p.lat));
 const names=[...new Set(pins.map(p=>p.label))].join(", ");
 const title=pins.length?(context==="headline"?"Headline or publisher region reference: ":context==="reference"?"Geographic reference: ":"Approximate geographic reference: ")+names:"OIB globe — no specific location";
 return <svg className="oib-link-globe" viewBox="0 0 48 28" width={size} height={size*28/48} role="img" aria-label={title} data-location={names||undefined} data-marker-count={pins.length}><title>{title}</title><g fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round"><ellipse cx="24" cy="14" rx="21" ry="11"/><path d="M24 3A10.5 11 0 0 0 24 25M24 3A10.5 11 0 0 1 24 25M24 3v22M3 14h42"/><path d="M5.8 8.5h36.4M5.8 19.5h36.4" opacity=".85"/></g>{pins.map((p,i)=>{const [x,y]=globeXY(p.lon,p.lat);return <circle key={p.label+i} className="oib-location-dot" cx={x} cy={y} r={pins.length>1?2.65:3.1} fill="#eaca71" stroke="#111b14" strokeWidth="1.3"/>;})}</svg>;
}
