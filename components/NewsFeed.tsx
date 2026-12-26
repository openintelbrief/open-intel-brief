"use client";
import {useEffect,useState} from "react";
import {RefreshCw,Pause,Play} from "lucide-react";
import OIBGlobe from "@/components/OIBGlobe";
import {byCode} from "@/lib/countries";
import {headlineMarkers} from "@/lib/location-markers";
import {newsMatchesScope,newsTitles,type NewsScope} from "@/lib/news-relevance";
import type {NewsItem} from "@/lib/feed-parsers";
type Payload={items:NewsItem[];checkedAt:string;sources:{id:string;ok:boolean}[];refreshSeconds:number;fallback?:boolean};
const filters=["All","Africa","Americas","Asia-Pacific","Europe","Middle East","Geopolitics","Military","Energy","Economy","Civil stability","Cyber"];
export default function NewsFeed({scope="world",compact=false,country,initialData}:{country?:string;initialData?:Payload;scope?:NewsScope;compact?:boolean}){
 const [data,setData]=useState<Payload|null>(initialData??null),[failed,setFailed]=useState(false),[paused,setPaused]=useState(false),[filter,setFilter]=useState("All"),[limit,setLimit]=useState(country?4:10),[reload,setReload]=useState(0);
 useEffect(()=>{
  let active=true;let controller:AbortController|null=null;let timer:ReturnType<typeof setInterval>|undefined;
  async function load(){controller?.abort();const c=new AbortController();controller=c;try{const r=await fetch("/api/news",{signal:c.signal});if(!r.ok)throw Error();const d=await r.json() as Payload;if(active&&!c.signal.aborted){setData(d);setFailed(false);}}catch{if(active&&!c.signal.aborted)setFailed(true);}}
  load();if(!paused)timer=setInterval(load,300000);return()=>{active=false;controller?.abort();if(timer)clearInterval(timer);};
 },[paused,reload]);
 const countryName=country?byCode(country)?.name:undefined;
 const items=(data?.items??[]).filter(i=>{
  if(countryName&&!(i.countries?.includes(country!)||headlineMarkers(i.title).some(m=>m.kind==="country"&&m.label===countryName)))return false;
  return scope==="world"?(filter==="All"||i.region===filter||i.category===filter):newsMatchesScope(i,scope);
 });
 const title=countryName?countryName+" newswire":newsTitles[scope];
 return <section className={"panel news-panel "+(compact?"news-compact":"")}><div className="panel-head"><div><h2>{title}</h2><p className="news-sub">{data?.fallback?"Dated OIB-reviewed reports · live headlines unavailable":"Publisher headlines · newest first"}</p></div><span className="status status-normal">{paused?"Paused":failed?"Check failed":data?data.fallback?"Dated fallback":data.sources.some(s=>s.ok)?"Auto-refresh":"Sources unavailable":"Connecting…"}</span></div><div className="news-toolbar">{scope==="world"&&!countryName&&<label className="time-range">Filter <select aria-label="Filter news" value={filter} onChange={e=>{setFilter(e.target.value);setLimit(10);}}>{filters.map(f=><option key={f}>{f}</option>)}</select></label>}<div className="news-controls"><button className="secondary-btn" aria-label={paused?"Resume news updates":"Pause news updates"} onClick={()=>setPaused(v=>!v)}>{paused?<Play size={13}/>:<Pause size={13}/>}</button><button className="secondary-btn" aria-label="Refresh news now" onClick={()=>setReload(v=>v+1)}><RefreshCw size={13}/></button></div></div><p className="source-note">{data?data.sources.filter(s=>s.ok).length+"/"+data.sources.length+" source feeds responding · Checked "+new Date(data.checkedAt).toLocaleString("en-AU",{timeZone:"UTC"})+" UTC.":"Retrieving public news feeds…"} {data?.fallback?"Live newswire returned no headlines; retained reports are explicitly dated. ":""}Refreshes every 5 minutes while open. Reports are attributed, not independently confirmed by OIB. {countryName?"Only headlines explicitly identifying this country are shown. ":""} {scope!=="world"?"Filtered for this topic; articles may overlap when genuinely relevant to multiple subjects. ":""}Globe dots indicate places named in headlines or publisher regions, not exact event locations.</p>{failed&&<p className="notice">Refresh failed. {data?"Previously retrieved headlines retained.":"Try refreshing again."}</p>}<div className="news-list">{items.slice(0,limit).map(i=><a key={i.id} href={i.url} target="_blank" rel="noreferrer" className="news-row"><div className="news-row-body"><div className="news-meta"><span>{i.region} · {i.category}</span><time dateTime={i.published}>{new Date(i.published).toLocaleString("en-AU",{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit",timeZone:"UTC"})}</time></div><strong>{i.title}</strong><small>{i.source}</small></div><OIBGlobe markers={headlineMarkers(i.title,i.region,i.source==="UN News")} context="headline" size={32}/></a>)}{!items.length&&<p className="news-empty">{data?"No matching recent headlines from the connected feeds. This does not mean no events occurred.":"Loading newswire…"}</p>}</div>{items.length>limit&&<button className="secondary-btn news-more" onClick={()=>setLimit(v=>v+10)}>Show more headlines</button>}</section>;
}
