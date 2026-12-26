"use client";
import {useEffect,useState} from "react";
import Link from "next/link";
import {byCode,countryHref} from "@/lib/countries";
import {warningSources} from "@/lib/national-warnings";
import type {WarningPayload} from "@/lib/warning-service";
export default function NationalWarningBanner({country}:{country?:string}){
 const [data,setData]=useState<WarningPayload|null>(null),[failed,setFailed]=useState(false),[now,setNow]=useState(0),[open,setOpen]=useState(false);
 useEffect(()=>{let active=true;const c=new AbortController();
 async function refresh(){try{const r=await fetch("/api/warnings",{signal:c.signal,cache:"no-store"});if(!r.ok)throw Error();const d=await r.json() as WarningPayload;if(active){setData(d);setNow(Date.now());setFailed(false);}}catch{if(active){setFailed(true);setNow(Date.now());}}}
 refresh();const timer=setInterval(refresh,120000),clock=setInterval(()=>setNow(Date.now()),15000);return()=>{active=false;c.abort();clearInterval(timer);clearInterval(clock);};
 },[]);
 const fresh=!!data&&now>0&&!failed&&Date.parse(data.checkedAt)>=now-5*60000;
 const items=(fresh?data?.items??[]:[]).filter(i=>Date.parse(i.expires)>now&&(!country||i.country===country));
 const sources=data?.sources.filter(s=>!country||s.country===country||s.id==="gdacs")??[];
 const monitored=warningSources.filter(s=>!country||s.country===country||s.id==="gdacs");
 const connected=sources.filter(s=>s.ok).length;
 const direct=monitored.filter(s=>s.country);
 return <section className={"public-warning-banner "+(items.length?"has-warnings":"")} aria-label="Public emergency warnings"><div className="warning-banner-heading"><b>PUBLIC EMERGENCY WARNINGS</b><span>{!data&&!failed?"Checking sources…":!fresh?"Feed unavailable":connected+"/"+monitored.length+" feeds responding"}</span></div>
 {items.length?<><ul className="warning-banner-list">{(open?items:items.slice(0,3)).map(i=><li key={i.id} className={i.severity==="Extreme"?"warning-extreme":"warning-severe"}><span className="warning-level">{i.severity==="Extreme"?"EXTREME":"SEVERE"}</span><Link href={countryHref(i.country)}>{byCode(i.country)?.name??i.country}</Link><a href={i.url} target="_blank" rel="noreferrer">{i.event} <span className="warning-details">· {i.kind==="official"?"Official public warning":"Recent GDACS disaster advisory"}</span></a></li>)}</ul>{items.length>3&&<button className="secondary-btn" onClick={()=>setOpen(v=>!v)}>{open?"Show fewer":`Show all ${items.length} warnings`}</button>}</>:<p className="warning-banner-empty">{!data&&!failed?"Checking connected official sources.":!fresh?"Current public warning data unavailable.":!connected?"No connected sources responded.":country&&!direct.length?"No national warning feed connected for this country; regional/global disaster coverage only.":"No qualifying warnings received in connected, sampled feeds."} Not an all-clear.</p>}
 <details className="warning-coverage"><summary>Coverage &amp; official sources{data?" · "+data.checkedAt.slice(11,16)+" UTC":""}</summary><p>Severe or extreme public warnings with explicit validity are sampled (up to eight recent CAP messages per feed; not comprehensive); disaster advisories are recent GDACS reports, not national siren confirmations. OIB is not an emergency alert service. Follow local authorities. Refreshes every two minutes while open; expired and unavailable data are hidden.</p>{country==="BH"&&<p>Bahrain weather warnings are separate from the MyGov siren service. <a href="https://www.bahrain.bh/" target="_blank" rel="noreferrer">Official Bahrain portal / MyGov</a> · Civil-protection siren feed not connected.</p>}<ul>{monitored.map(s=><li key={s.id}><a href={s.url} target="_blank" rel="noreferrer">{s.name}</a> · {sources.find(v=>v.id===s.id)?.ok?"Responding":"Unavailable or incomplete"}</li>)}</ul><a href="https://severeweather.wmo.int/sources.html" target="_blank" rel="noreferrer">WMO alerting authority directory</a></details></section>;
}
