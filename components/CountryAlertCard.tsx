import Link from "next/link";
import {alertLevels,calculateAlert,getAlertEvidence} from "@/lib/alert";
import {countryAlertSummary} from "@/lib/country-alerts";
export default function CountryAlertCard({code,name,now}:{code:string;name:string;now:number}){
 const data=calculateAlert(getAlertEvidence(),now,code);
 const summary=countryAlertSummary(data);
 const level=alertLevels.find(l=>l.level===summary.level);
 return <Link className="panel country-alert-card" href={"/alerts?country="+code.toLowerCase()+"#country-alert"} aria-label={name+" country alert assessment: "+(level?level.level+" "+level.label:"insufficient coverage")}>
  <div className="cal-card-top"><div><div className="cal-eyebrow">COUNTRY ALERT LEVEL</div><div className="cal-value" style={{color:level?.color}}>CAL {level?.level??"—"} <span>{level?.label??"Unrated"}</span></div></div><span className="text-link">Assessment <span aria-hidden="true">›</span></span></div>
  <div className="cal-card-scale" aria-hidden="true">{alertLevels.map(l=><span key={l.level} style={{color:l.color,borderColor:l.color,background:l.level===summary.level?l.color+"30":undefined,opacity:l.level===summary.level?1:.55}}>{l.level}</span>)}</div>
  <div className="cal-card-meta"><span>{summary.coverage}% weighted coverage</span><span>{summary.level===null?"Insufficient evidence":"Provisional"}</span></div>
  {summary.level===null&&summary.strongest!==null&&<p className="cal-card-signal">Highest assessed domain: {summary.domain} · {summary.strongest}/5. Not an overall country rating.</p>}
 </Link>;
}
