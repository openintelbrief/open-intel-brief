import Link from "next/link";
import {riskAxes,type RiskPoint} from "@/lib/comparison-axes";
import {nationalRadarGeometry,radarCenter,radarXY} from "@/lib/country-radar";

const labels=["Geo","Energy","Econ","Cyber","Civil","Infra"];
const labelPositions=[
 {x:95,y:14,anchor:"middle"},{x:189,y:50,anchor:"end"},{x:189,y:110,anchor:"end"},
 {x:95,y:147,anchor:"middle"},{x:1,y:110,anchor:"start"},{x:1,y:50,anchor:"start"}
] as const;
export default function CountryRiskRadar({name,code,points}:{name:string;code:string;points:(RiskPoint|null)[]}){
 const {points:vertices,segments,polygon}=nationalRadarGeometry(points);
 const summary=riskAxes.map((a,i)=>a.label+": "+(vertices[i]?points[i]!.value+" of 5, "+(points[i]!.baseline?"historical baseline":"reviewed evidence"):"unavailable")).join("; ");
 return <Link className="country-risk-radar" href={"/alerts?country="+code.toLowerCase()+"#country-alert"} aria-label={name+" risk profile. "+summary+". View detailed assessment."}>
  <span className="country-risk-radar-title">Risk profile <span>1–5</span></span>
  <svg viewBox="0 0 190 158" aria-hidden="true" focusable="false">
   <g fill="none" stroke="#435746" strokeWidth=".8">
    {[1,2,3,4,5].map(level=><polygon key={level} points={riskAxes.map((_,i)=>{const p=radarXY(i,level);return p.x+","+p.y;}).join(" ")}/>)}
    {riskAxes.map((a,i)=>{const p=radarXY(i,5);return <line key={a.id} x1={radarCenter.x} y1={radarCenter.y} x2={p.x} y2={p.y}/>;})}
   </g>
   {polygon&&<polygon points={polygon} fill="#a7bc86" fillOpacity=".13"/>}
   {segments.map(({a,b,baseline})=><line key={a.index} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#a7bc86" strokeWidth="1.8" strokeDasharray={baseline?"4 2":undefined}/>)}
   {vertices.map((p,i)=>p&&<circle key={i} cx={p.x} cy={p.y} r="3.3" stroke="#d0dfb1" strokeWidth="1.4" fill={p.baseline?"#121c15":"#d0dfb1"}/>)}
   {riskAxes.map((a,i)=>{const {x,y,anchor}=labelPositions[i];return <text key={a.id} x={x} y={y} fontSize="10" dominantBaseline="middle" textAnchor={anchor} fill={vertices[i]?"#cbd5b5":"#91a18b"}>{labels[i]} {vertices[i]?points[i]!.value:"—"}</text>})}
  </svg>
  <span className="country-risk-radar-legend">○ Baseline · — Unknown</span>
 </Link>;
}
