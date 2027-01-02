"use client";
import ReportTimestamp from "@/components/ReportTimestamp";
import {useEffect,useState} from "react";
import Link from "next/link";
import {byCode,countryHref} from "@/lib/countries";
import {warningSources,groupPublicWarnings,type PublicWarning} from "@/lib/national-warnings";
import {warningView,WARNING_FRESH_MS} from "@/lib/warning-freshness";
import type {WarningPayload} from "@/lib/warning-service";
import {recentCivilWarnings} from "@/lib/reviewed-civil-warnings";
function WarningRow({country,items,weather=false}:{country:string;items:PublicWarning[];weather?:boolean}){
 const severity=items.some(i=>i.severity==="Extreme")?"EXTREME":"SEVERE";
 const events=[...new Set(items.map(i=>i.event))];const source=items[0];
 return <li className={severity==="EXTREME"?"warning-extreme":"warning-severe"}><span className="warning-level">{severity}</span><Link href={countryHref(country)}>{byCode(country)?.name??country}</Link><span className="warning-row-body">{weather?events.slice(0,3).join(" · ")+(events.length>3?" + "+(events.length-3)+" more":""):events.join(" · ")} <span className="warning-details">· {items.length>1?items.length+" distinct reports":source.kind==="official"?"Official warning":"GDACS advisory"}</span> <ReportTimestamp date={source.issued} kind="issued"/> <a href={source.url} target="_blank" rel="noreferrer">Source</a></span>{items.length>1&&<details className="warning-row-sources"><summary>All sources</summary><ul>{items.map(i=><li key={i.id}><a href={i.url} target="_blank" rel="noreferrer">{i.event} · {i.source}</a> · {i.kind==="official"?"Official warning":"GDACS advisory"} · <ReportTimestamp date={i.issued} kind="issued"/></li>)}</ul></details>}</li>;
}
export default function NationalWarningBanner({country,onPriorityChange,onCivilNoticeChange}:{country?:string;onPriorityChange?:(critical:boolean)=>void;onCivilNoticeChange?:(reported:boolean)=>void}){
 const [data,setData]=useState<WarningPayload|null>(null),[lastGood,setLastGood]=useState<WarningPayload|null>(null),[failed,setFailed]=useState(false),[now,setNow]=useState(0),[open,setOpen]=useState(false);
 useEffect(()=>{let active=true;let next:ReturnType<typeof setTimeout>;let controller:AbortController|undefined;let attempts=0;
 async function refresh(){
  const c=new AbortController();controller=c;const timeout=setTimeout(()=>c.abort(),25000);
  let delay=120000;
  try{
   const r=await fetch("/api/warnings",{signal:c.signal,cache:"no-store"});if(!r.ok)throw Error();
   const d=await r.json() as WarningPayload;if(!Array.isArray(d.sources)||!Array.isArray(d.items)||!Number.isFinite(Date.parse(d.checkedAt)))throw Error();
   if(!active)return;
   setData(d);setNow(Date.now());setFailed(false);
   if(d.sources.some(s=>s.ok))setLastGood(old=>!old||Date.parse(d.checkedAt)>=Date.parse(old.checkedAt)?d:old);
   const stale=Date.now()-Date.parse(d.checkedAt)>WARNING_FRESH_MS||!d.sources.some(s=>s.ok);
   attempts=stale?attempts+1:0;if(stale)delay=Math.min(120000,15000*2**Math.min(attempts-1,3));
  }catch{if(active){setFailed(true);setNow(Date.now());attempts++;delay=Math.min(120000,15000*2**Math.min(attempts-1,3));}}
  finally{clearTimeout(timeout);if(active)next=setTimeout(refresh,delay);}
 }
 refresh();const clock=setInterval(()=>setNow(Date.now()),15000);return()=>{active=false;controller?.abort();clearTimeout(next);clearInterval(clock);};
 },[]);
 const view=warningView(data,lastGood,failed,now,country),fresh=view.current,items=view.items;
 const critical=fresh&&items.some(i=>i.severity==="Extreme");
 const notices=now?recentCivilWarnings(data?.reportedNotices??[],now,country):[];
 const hasCivilNotice=notices.length>0;
 useEffect(()=>{onCivilNoticeChange?.(hasCivilNotice);},[hasCivilNotice,onCivilNoticeChange]);
 useEffect(()=>{onPriorityChange?.(critical);},[critical,onPriorityChange]);
 const previous=groupPublicWarnings(view.previous,now);
 const grouped=groupPublicWarnings(items,now),other=grouped.filter(g=>g.other.length),weather=grouped.filter(g=>g.weather.length);
 const sources=data?.sources.filter(s=>!country||s.country===country||s.id==="gdacs")??[];
 const monitored=warningSources.filter(s=>!country||s.country===country||s.id==="gdacs");
 const responding=sources.filter(s=>s.ok),direct=monitored.filter(s=>s.country),countryCount=new Set(direct.map(s=>s.country)).size,respondingCountries=new Set(responding.flatMap(s=>s.country?[s.country]:[])).size;
 return <section className={"public-warning-banner compact-warnings "+(other.length||hasCivilNotice?"has-warnings":"")+(critical?" has-critical-warning":"")} aria-label="Public emergency warnings"><div className="warning-banner-heading"><b>PUBLIC EMERGENCY WARNINGS</b><span>{hasCivilNotice?"Civil warning reported":critical?"Extreme warning active":!data&&!failed?"Checking sources…":!fresh?(data?"Awaiting fresh data":"Retrying connection"):country?responding.length+"/"+monitored.length+" feeds responding":respondingCountries+"/"+countryCount+" countries responding"}</span></div>
 {hasCivilNotice&&<><p className="source-note"><b>Recent civil-protection warnings</b> · issuance reported, current status not independently verified. Follow local authorities for an all-clear.</p><ul className="warning-banner-list">{notices.map(n=><li key={n.id} className="warning-severe"><span className="warning-level">REPORTED</span><Link href={countryHref(n.country)}>{byCode(n.country)?.name??n.country}</Link><span className="warning-row-body">{n.event} <span className="warning-details">· {n.status==="confirmed-issuance"?"Issuance confirmed":"Source-reported"} · {n.authority}</span> <ReportTimestamp date={n.reportedAt} kind="reported"/> <a href={n.url} target="_blank" rel="noreferrer">Source</a></span></li>)}</ul></>}
 {other.length?<><ul className="warning-banner-list">{(open?other:other.slice(0,3)).map(g=><WarningRow key={g.country} country={g.country} items={g.other}/>)}</ul>{other.length>3&&<button className="secondary-btn" onClick={()=>setOpen(v=>!v)}>{open?"Show fewer":`Show all ${other.length} countries`}</button>}</>:<p className="warning-banner-empty">{!data&&!failed?"Checking connected official sources.":!fresh?(data?"Latest check not current for this view; retrying.":"Connection interrupted; retrying."):country&&!direct.length?"No national feed connected; global disaster coverage only.":country&&!responding.some(s=>s.country===country)?"National feeds unavailable; global disaster coverage only.":hasCivilNotice?"No additional current non-weather feed warnings received.":"No qualifying non-weather warnings received."} Not an all-clear.</p>}
 {weather.length>0&&<details className="warning-weather"><summary>Weather warnings · {weather.length} {weather.length===1?"country":"countries"} · {weather.reduce((n,g)=>n+g.weather.length,0)} distinct reports</summary><ul className="warning-banner-list">{weather.map(g=><WarningRow key={g.country} country={g.country} items={g.weather} weather/>)}</ul></details>}
 {previous.length>0&&<details className="warning-weather"><summary>Last received warnings · unconfirmed · {view.previousAt?.slice(11,16)} UTC</summary><p>These are earlier reports, not confirmed active. They may have been changed or cancelled.</p><ul>{previous.map(g=><li key={g.country}>{byCode(g.country)?.name??g.country} · {[...new Set([...g.other,...g.weather].map(i=>i.event))].join(" · ")}</li>)}</ul></details>}
 <details className="warning-coverage"><summary>Coverage &amp; sources{data?" · "+data.checkedAt.slice(11,16)+" UTC":""}</summary><p>{countryCount} national feed {countryCount===1?"country":"countries"} configured; {responding.length}/{monitored.length} feeds responding. WMO sources are primarily meteorological; civil protection feeds are not available everywhere. Severe/extreme alerts are sampled (up to eight recent CAP messages per feed); GDACS disaster advisories are not siren confirmations. Follow local authorities. Refreshes every two minutes while open; temporary failures retry automatically. Only recent successful checks are shown as current; previous reports may be retained for up to 15 minutes, separately labelled and never treated as active. Recent civil-protection notices from automated liveblog collection and reviewed official statements appear separately for six hours from their original report time; this is a display window, not an official expiry or confirmation that the warning remains active. No direct siren feed is implied. Not an emergency alert service.</p><p><a href="https://www.aljazeera.com/tag/israel-iran-conflict" target="_blank" rel="noreferrer">Automated Middle East civil-protection reporting</a> · {data?.civilSourceHealth?.ok?`Responding (${data.civilSourceHealth.blogsChecked}/${data.civilSourceHealth.blogsAttempted} blogs)`:"Unavailable or incomplete"}{data?.civilSourceHealth?` · checked ${data.civilSourceHealth.checkedAt.slice(11,16)} UTC`:""}. Selected liveblog coverage, not a comprehensive official warning feed.</p>{country==="BH"&&<p>Bahrain weather warnings are separate from the MyGov siren service. <a href="https://www.bahrain.bh/" target="_blank" rel="noreferrer">Official Bahrain portal / MyGov</a> · Civil-protection siren feed not connected.</p>}<ul>{monitored.map(s=><li key={s.id}><a href={s.url} target="_blank" rel="noreferrer">{s.name}</a> · {sources.find(v=>v.id===s.id)?.ok?"Responding":"Unavailable or incomplete"}</li>)}</ul><a href="https://severeweather.wmo.int/sources.html" target="_blank" rel="noreferrer">WMO alerting authority directory</a></details></section>;
}
