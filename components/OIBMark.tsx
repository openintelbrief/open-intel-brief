import {countryMarker,globeXY} from "@/lib/location-markers";
export default function OIBMark({country,width=84}:{country?:string;width?:number}){
 const point=country?countryMarker(country):undefined;
 const xy=point?globeXY(point.lon,point.lat):undefined;
 return <svg className="oib-brand-mark" viewBox="0 0 240 116" width={width} height={width*116/240} role="img" aria-label={point?`OIB globe · ${point.label}`:"Open Intel Brief"} data-location={point?.label} data-marker-count={point?1:0}>
  <title>{point?`Open Intel Brief · ${point.label} geographic reference`:"Open Intel Brief"}</title>
  <image href="/oib-mark.svg" x="0" y="0" width="240" height="116"/>
  {xy&&<circle cx={120+(xy[0]-24)*111/21} cy={58+(xy[1]-14)*49/11} r="8" fill="#f4ce66" stroke="#111b14" strokeWidth="3"/>}
 </svg>;
}
