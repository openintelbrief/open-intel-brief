"use client";
import {useEffect,useState} from "react";
import {ChevronLeft,ChevronRight,Pause,Play,X} from "lucide-react";
import type {WireItem} from "@/lib/intel-wire";
import ReportTimestamp from "@/components/ReportTimestamp";
import styles from "./IntelWire.module.css";
const REFRESH_MS=60000,ROTATION_MS=6000;
export default function IntelWire({initialItems}:{initialItems:WireItem[]}){
 const [items,setItems]=useState(initialItems),[activeId,setActiveId]=useState<string|null>(null);
 const [paused,setPaused]=useState(false),[hovered,setHovered]=useState(false),[focused,setFocused]=useState(false),[expanded,setExpanded]=useState(false),[failed,setFailed]=useState(false);
 const index=Math.max(0,items.findIndex(i=>i.id===activeId)),item=items[index];
 const stopped=paused||hovered||focused||expanded;
 useEffect(()=>{
  const media=window.matchMedia("(prefers-reduced-motion: reduce)");
  if(media.matches)setPaused(true);
 },[]);
 useEffect(()=>{
  let running=true;let controller:AbortController|null=null;
  async function refresh(){
   if(document.visibilityState!=="visible"||controller)return;
   const c=new AbortController();controller=c;
   try{
    const response=await fetch("/api/intel-wire",{cache:"no-store",signal:c.signal});
    if(!response.ok)throw Error("Refresh failed");
    const data=await response.json() as {items:WireItem[]};
    if(!Array.isArray(data.items))throw Error("Invalid response");
    if(running&&!c.signal.aborted){setItems(data.items);setFailed(false);}
   }catch{if(running&&!c.signal.aborted)setFailed(true);}
   finally{controller=null;}
  }
  const interval=window.setInterval(refresh,REFRESH_MS);
  const onVisibility=()=>{if(document.visibilityState==="visible")void refresh();};
  document.addEventListener("visibilitychange",onVisibility);
  void refresh();
  return()=>{running=false;controller?.abort();window.clearInterval(interval);document.removeEventListener("visibilitychange",onVisibility);};
 },[]);
 useEffect(()=>{
  if(stopped||items.length<2)return;
  const interval=window.setInterval(()=>{
   if(document.visibilityState!=="visible")return;
   setActiveId(id=>items[(Math.max(0,items.findIndex(i=>i.id===id))+1)%items.length].id);
  },ROTATION_MS);
  return()=>window.clearInterval(interval);
 },[items,stopped]);
 function step(offset:number){if(items.length<2)return;setExpanded(false);setActiveId(items[(index+offset+items.length)%items.length].id);}
 const badge=item?.status==="Verification Pending"?styles.pending:item?.status==="Verified"?styles.verified:styles.reported;
 return <section className={styles.wire} aria-label="OIB intelligence wire" onMouseEnter={()=>setHovered(true)} onMouseLeave={()=>setHovered(false)} onFocusCapture={()=>setFocused(true)} onBlurCapture={e=>{if(!e.currentTarget.contains(e.relatedTarget))setFocused(false);}}>
  <div className={styles.bar}>
   <div className={styles.brand}><span aria-hidden="true" className={styles.dot}/>OIB INTEL WIRE</div>
   {item?<div className={styles.viewport}><div className={styles.slide} key={item.id}>
    <span className={`${styles.badge} ${badge}`}>{item.status}</span>
    <button type="button" className={styles.headline} aria-expanded={expanded} aria-controls="intel-wire-details" onClick={()=>{setActiveId(item.id);setExpanded(v=>!v);}}>{item.headline}</button>
    <span className={styles.meta}>{item.source} · <time dateTime={item.date}>{item.date.slice(8,10)}/{item.date.slice(5,7)}</time></span>
   </div></div>:<span className={styles.empty}>No recent reviewed reports available.</span>}
   <div className={styles.controls} role="group" aria-label="Intelligence wire controls">
    <span className={styles.counter}>{failed?"Refresh failed":items.length?index+1+"/"+items.length:"—"}</span>
    <button type="button" aria-label="Previous report" onClick={()=>step(-1)} disabled={items.length<2}><ChevronLeft size={15}/></button>
    <button type="button" aria-label={paused?"Resume rotation":"Pause rotation"} aria-pressed={paused} onClick={()=>setPaused(v=>!v)} disabled={items.length<2}>{paused?<Play size={13}/>:<Pause size={13}/>}</button>
    <button type="button" aria-label="Next report" onClick={()=>step(1)} disabled={items.length<2}><ChevronRight size={15}/></button>
   </div>
  </div>
  {expanded&&item&&<div id="intel-wire-details" className={styles.detail}>
   <div className={styles.detailHead}><strong>{item.title}</strong><button type="button" aria-label="Close intelligence brief" onClick={()=>setExpanded(false)}><X size={16}/></button></div>
   <div className={styles.detailMeta}><span className={`${styles.badge} ${badge}`}>{item.status}</span><ReportTimestamp date={item.date} kind={item.dateType??"reported"}/></div>
   <p>{item.summary}</p><p><b>Why it matters:</b> {item.why}</p><p><b>Watch next:</b> {item.watch}</p>
   <small>{item.confidence}</small><a href={item.url} target="_blank" rel="noreferrer">Read original source · {item.source}</a>
  </div>}
 </section>;
}
