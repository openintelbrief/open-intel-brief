import {countryMarker,globeXY} from "@/lib/location-markers";
export default function OIBMark({country,width=84}:{country?:string;width?:number}){
 const point=country?countryMarker(country):undefined;
 const xy=point?globeXY(point.lon,point.lat):undefined;
 return <svg className="oib-brand-mark" viewBox="0 0 240 116" width={width} height={width*116/240} aria-hidden="true" focusable="false" data-location={point?.label} data-marker-count={point?1:0}>
  <g className="oib-mark-blink">
   <image className="oib-mark-wordmark" href="/oib-mark.svg" x="0" y="0" width="240" height="116"/>
   <g className="oib-mark-eye" opacity="0">
    <g fill="none" stroke="#d5cba0" strokeWidth="3.5" strokeLinecap="round">
     <ellipse cx="120" cy="58" rx="111" ry="49"/>
     <ellipse cx="120" cy="58" rx="58" ry="49"/>
     <path d="M23 34Q120 5 217 34M23 82q97 29 194 0M9 58h222"/>
    </g>
    <g className="oib-mark-iris">
     <circle cx="120" cy="58" r="32" fill="#101711" stroke="#f1e8c8" strokeWidth="7"/>
     <circle cx="120" cy="58" r="14" fill="#a6ba80"/>
     <circle cx="113" cy="50" r="4" fill="#f1e8c8"/>
    </g>
    <g fill="#a6ba80"><circle cx="9" cy="58" r="4"/><circle cx="231" cy="58" r="4"/></g>
   </g>
  </g>
  {xy&&<circle cx={120+(xy[0]-24)*111/21} cy={58+(xy[1]-14)*49/11} r="8" fill="#f4ce66" stroke="#111b14" strokeWidth="3"/>}
 </svg>;
}
