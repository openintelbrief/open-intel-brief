"use client";
import {useEffect,useState} from "react";
import Link from "next/link";
import {byCode,countryHref} from "@/lib/countries";
import {warningSources,groupPublicWarnings,type PublicWarning} from "@/lib/national-warnings";
import type {WarningPayload} from "@/lib/warning-service";
function WarningRow({country,items,weather=false}:{country:string;items:PublicWarning[];weather?:boolean}){
 const severity=items.some(i=>i.severity==="Extreme")?"EXTREME":"SEVERE";
 const events=[...new Set(items.map(i=>i.event))];const source=items[0];
 return <li className={severity==="EXTREME"?"warning-extreme":"warning-severe"}><span className="warning-level">{severity}</span><Link href={countryHref(country)}>{byCode(country)?.name??country}</Link><span className="warning-row-body">{weather?events.slice(0,3).join(" · ")+(events.length>3?" + "+(events.length-3)+" more":""):events.join(" · ")} <span className="warning-details">· {items.length>1?items.length+" distinct reports":source.kind==="official"?"Official warning":"GDACS advisory"}</span> <a href={source.url} target="_blank" rel="noreferrer">Source</a></span>{items.length>1&&<details className="warning-row-sources"><summary>All sources</summary><ul>{items.map(i=><li key={i.id}><a href={i.url} target="_blank" rel="noreferrer">{i.event} · {i.source}</a> · {i.kind==="official"?"Official warning":"GDACS advisory"}</li>)}</ul></details>}</li>;
}
export default function NationalWarningBanner({country}:{country?:string}){
 const [data,setData]=useState<WarningPayload|null>(null),[failed,setFailed]=useState(false),[now,setNow]=useState(0),[open,setOpen]=useState(false);
 useEffect(()=>{let active=true;const c=new AbortController();
 async function refresh(){try{const r=await fetch("/api/warnings",{signal:c.signal,cache:"no-store"});if(!r.ok)throw Error();const d=await r.json() as WarningPayload;if(active){setData(d);setNow(Date.now());setFailed(false);}}catch{if(active){setFailed(true);setNow(Date.now());}}}
 refresh();const timer=setInterval(refresh,120000),clock=setInterval(()=>setNow(Date.now()),15000);return()=>{active=false;c.abort();clearInterval(timer);clearInterval(clock);};
 },[]);
 const fresh=!!data&&now>0&&!failed&&Date.parse(data.checkedAt)>=now-5*60000;
 const items=(fresh?data?.items??[]:[]).filter(i=>Date.parse(i.expires)>now&&(!country||i.country===country));
 const grouped=groupPublicWarnings(items,now),other=grouped.filter(g=>g.other.length),weather=grouped.filter(g=>g.weather.length);
 const sources=data?.sources.filter(s=>!country||s.country===country||s.id==="gdacs")??[];
 const monitored=warningSources.filter(s=>!country||s.country===country||s.id==="gdacs");
 const responding=sources.filter(s=>s.ok),direct=monitored.filter(s=>s.country),countryCount=new Set(direct.map(s=>s.country)).size,respondingCountries=new Set(responding.flatMap(s=>s.country?[s.country]:[])).size;
 return <section className={"public-warning-banner compact-warnings "+(other.length?"has-warnings":"")} aria-label="Public emergency warnings"><div className="warning-banner-heading"><b>PUBLIC EMERGENCY WARNINGS</b><span>{!data&&!failed?"Checking sources…":!fresh?"Feed unavailable":country?responding.length+"/"+monitored.length+" feeds responding":respondingCountries+"/"+countryCount+" countries responding"}</span></div>
 {other.length?<><ul className="warning-banner-list">{(open?other:other.slice(0,3)).map(g=><WarningRow key={g.country} country={g.country} items={g.other}/>)}</ul>{other.length>3&&<button className="secondary-btn" onClick={()=>setOpen(v=>!v)}>{open?"Show fewer":`Show all ${other.length} countries`}</button>}</>:<p className="warning-banner-empty">{!data&&!failed?"Checking connected official sources.":!fresh?"Current warning data unavailable.":!responding.length?"No connected sources responded.":country&&!direct.length?"No national feed connected; global disaster coverage only.":"No qualifying non-weather warnings received."} Not an all-clear.</p>}
 {weather.length>0&&<details className="warning-weather"><summary>Weather warnings · {weather.length} {weather.length===1?"country":"countries"} · {weather.reduce((n,g)=>n+g.weather.length,0)} distinct reports</summary><ul className="warning-banner-list">{weather.map(g=><WarningRow key={g.country} country={g.country} items={g.weather} weather/>)}</ul></details>}
 <details className="warning-coverage"><summary>Coverage &amp; sources{data?" · "+data.checkedAt.slice(11,16)+" UTC":""}</summary><p>{countryCount} national feed {countryCount===1?"country":"countries"} configured; {responding.length}/{monitored.length} feeds responding. WMO sources are primarily meteorological; civil protection feeds are not available everywhere. Severe/extreme alerts are sampled (up to eight recent CAP messages per feed); GDACS disaster advisories are not siren confirmations. Follow local authorities. Refreshes every two minutes while open. Not an emergency alert service.</p>{country==="BH"&&<p>Bahrain weather warnings are separate from the MyGov siren service. <a href="https://www.bahrain.bh/" target="_blank" rel="noreferrer">Official Bahrain portal / MyGov</a> · Civil-protection siren feed not connected.</p>}<ul>{monitored.map(s=><li key={s.id}><a href={s.url} target="_blank" rel="noreferrer">{s.name}</a> · {sources.find(v=>v.id===s.id)?.ok?"Responding":"Unavailable or incomplete"}</li>)}</ul><a href="https://severeweather.wmo.int/sources.html" target="_blank" rel="noreferrer">WMO alerting authority directory</a></details></section>;
}
