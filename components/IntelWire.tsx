"use client";
import {useEffect,useRef,useState,type PointerEvent as ReactPointerEvent} from "react";
import {ChevronLeft,ChevronRight,Pause,Play,X} from "lucide-react";
import type {WireItem} from "@/lib/intel-wire";
import type {WireSourceHealth} from "@/lib/wire-source-service";
import {usePublishWireItems} from "@/components/WireMapSync";
import {reportTime} from "@/lib/report-time";
import ReportTimestamp from "@/components/ReportTimestamp";
import {AssessmentComplete,AssessmentText} from "@/components/OibAssessment";
import styles from "./IntelWire.module.css";
const REFRESH_MS=60000,ROTATION_MS=6000;
const SLIDE_MS=380;
const newestFirst=(rows:WireItem[])=>rows.slice().sort((a,b)=>Date.parse(b.date)-Date.parse(a.date)||a.id.localeCompare(b.id));
function badgeClass(item:WireItem){return item.status==="Verification Pending"?styles.pending:item.status==="Verified"?styles.verified:styles.reported;}
export default function IntelWire({initialItems}:{initialItems:WireItem[]}){
 const [items,setItems]=useState(()=>newestFirst(initialItems)),[activeId,setActiveId]=useState<string|null>(null),[clock,setClock]=useState(0);
 const [paused,setPaused]=useState(false),[hovered,setHovered]=useState(false),[focused,setFocused]=useState(false),[expanded,setExpanded]=useState(false),[failed,setFailed]=useState(false);
 const [sourceHealth,setSourceHealth]=useState<WireSourceHealth|null>(null);
 const staleSources=!!sourceHealth&&(sourceHealth.responding===0||!!clock&&clock-Date.parse(sourceHealth.checkedAt)>7*60000);
 const partial=!!sourceHealth&&sourceHealth.responding<sourceHealth.total;
 const [movement,setMovement]=useState<-1|0|1>(0),[pressed,setPressed]=useState(false),[dragX,setDragX]=useState(0),[returning,setReturning]=useState(false);
 const gesture=useRef<{id:number;x:number;y:number;dragged:boolean}|null>(null),suppressClick=useRef(false),interaction=useRef(false),latestId=useRef(initialItems[0]?.id);
 const index=Math.max(0,items.findIndex(i=>i.id===activeId)),item=items[index];
 const publishWireItems=usePublishWireItems();
 useEffect(()=>{publishWireItems?.(items);},[items,publishWireItems]);
 const pointerBusy=pressed||movement!==0||returning;
 const stopped=paused||hovered||focused||expanded||pointerBusy;
 useEffect(()=>{interaction.current=hovered||focused||expanded||pointerBusy||paused;},[hovered,focused,expanded,pointerBusy,paused]);
 useEffect(()=>{
  const media=window.matchMedia("(prefers-reduced-motion: reduce)");
  if(media.matches)setPaused(true);
  const tick=()=>setClock(Date.now());tick();
  const timer=window.setInterval(tick,15000);
  return()=>window.clearInterval(timer);
 },[]);
 useEffect(()=>{
  let running=true;let controller:AbortController|null=null;
  async function refresh(){
   if(document.visibilityState!=="visible"||controller)return;
   const c=new AbortController();controller=c;
   try{
    const response=await fetch("/api/intel-wire",{cache:"no-store",signal:c.signal});
    if(!response.ok)throw Error("Refresh failed");
    const data=await response.json() as {items:WireItem[];sourceHealth?:WireSourceHealth|null};
    if(!Array.isArray(data.items))throw Error("Invalid response");
    if(running&&!c.signal.aborted){
     setSourceHealth(data.sourceHealth??null);
     if(!data.sourceHealth||data.sourceHealth.responding===0){setFailed(true);return;}
     const sorted=newestFirst(data.items),first=sorted[0]?.id;
     if(first!==latestId.current&&!interaction.current){setActiveId(first??null);setExpanded(false);}
     latestId.current=first;
     setItems(previous=>JSON.stringify(previous)===JSON.stringify(sorted)?previous:sorted);setFailed(false);
    }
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
  const timer=window.setTimeout(()=>{
   if(document.visibilityState==="visible"){setExpanded(false);setMovement(1);}
  },ROTATION_MS);
  // Hidden pages may resume rotation after becoming visible, even if no new report arrives.
  const onVisibility=()=>{if(document.visibilityState==="visible"&&!stopped)setMovement(1);};
  document.addEventListener("visibilitychange",onVisibility);
  return()=>{window.clearTimeout(timer);document.removeEventListener("visibilitychange",onVisibility);};
 },[items,stopped]);
 useEffect(()=>{
  if(!movement&&!returning)return;
  const timer=window.setTimeout(()=>{
   if(movement&&items.length>1)setActiveId(items[(index+movement+items.length)%items.length].id);
   setMovement(0);setReturning(false);setDragX(0);
  },SLIDE_MS);
  return()=>window.clearTimeout(timer);
 },[movement,returning,index,items]);
 function step(offset:-1|1){
  if(items.length<2||pointerBusy)return;
  setExpanded(false);setMovement(offset);
 }
 function onPointerDown(e:ReactPointerEvent<HTMLDivElement>){
  if(items.length<2||movement!==0||returning||!e.isPrimary||e.button!==0)return;
  suppressClick.current=false;
  gesture.current={id:e.pointerId,x:e.clientX,y:e.clientY,dragged:false};setPressed(true);
 }
 function onPointerMove(e:ReactPointerEvent<HTMLDivElement>){
  const g=gesture.current;if(!g||g.id!==e.pointerId)return;
  const dx=e.clientX-g.x,dy=e.clientY-g.y;
  if(!g.dragged){
   if(Math.abs(dx)<8||Math.abs(dx)<=Math.abs(dy))return;
   g.dragged=true;suppressClick.current=true;
   e.currentTarget.setPointerCapture(e.pointerId);
  }
  setDragX(Math.max(-e.currentTarget.clientWidth,Math.min(e.currentTarget.clientWidth,dx)));
 }
 function finishPointer(e:ReactPointerEvent<HTMLDivElement>,cancel=false){
  const g=gesture.current;if(!g||g.id!==e.pointerId)return;
  gesture.current=null;setPressed(false);
  if(e.currentTarget.hasPointerCapture(e.pointerId))e.currentTarget.releasePointerCapture(e.pointerId);
  if(!g.dragged)return;
  const dx=e.clientX-g.x,threshold=Math.min(65,e.currentTarget.clientWidth*.18);
  if(!cancel&&Math.abs(dx)>=threshold&&items.length>1){setExpanded(false);setMovement(dx<0?1:-1);}
  else setReturning(true);
  setDragX(0);
 }
 function renderSlide(report:WireItem,slot:"previous"|"current"|"next"){
  const current=slot==="current",date=reportTime(report.date,report.dateType??"reported",clock);
  const age=date.relative?date.relative.replace(/ minutes? ago$/," min ago").replace(/ hours? ago$/," hr ago"):date.absolute;
  return <div key={slot+":"+report.id} className={`${styles.slide} ${current&&report.conflictRelated?styles.conflictPulse:""} ${current?"":styles.side}`} aria-hidden={!current}>
   <span className={`${styles.badge} ${badgeClass(report)}`}>{report.status}</span>
   <button type="button" tabIndex={current?0:-1} className={styles.headline} aria-expanded={current&&expanded} aria-controls="intel-wire-details" onClick={()=>{if(!current)return;setActiveId(report.id);setExpanded(v=>!v);}}>{report.headline}</button>
   <span className={styles.meta}><span className={styles.source} title={report.source}>{report.source}</span><time className={styles.age} dateTime={report.date} title={date.label+" · "+date.absolute}>{date.label} {age}</time></span>
  </div>;
 }
 return <section className={styles.wire} aria-label="OIB intelligence wire" onPointerEnter={e=>{if(e.pointerType==="mouse")setHovered(true);}} onPointerLeave={e=>{if(e.pointerType==="mouse")setHovered(false);}} onFocusCapture={e=>setFocused(e.target.matches(":focus-visible"))} onBlurCapture={e=>{if(!e.currentTarget.contains(e.relatedTarget))setFocused(false);}}>
  <div className={styles.bar}>
   <div className={styles.brand}><span className={`${styles.live} ${failed||staleSources?styles.stale:""}`} title={failed||staleSources?"Source collection unavailable or stale; retained reports may be shown":partial?"Live publisher feed · some sources unavailable":"Live publisher feed · report times are original publication times"}><span aria-hidden="true" className={styles.dot}/>{failed||staleSources?"STALE":!sourceHealth?"CHECKING":"LIVE"}</span><span>OIB INTEL WIRE</span></div>
   {item?<div className={`${styles.viewport} ${pressed?styles.grabbing:""}`} onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={e=>finishPointer(e)} onPointerCancel={e=>finishPointer(e,true)} onLostPointerCapture={e=>finishPointer(e,true)} onPointerLeave={e=>{if(gesture.current&&!gesture.current.dragged)finishPointer(e,true);}} onClickCapture={e=>{if(suppressClick.current&&e.detail!==0){e.preventDefault();e.stopPropagation();suppressClick.current=false;}}}>
    <div className={`${styles.track} ${movement||returning?styles.sliding:""}`} style={{transform:`translate3d(calc(${-100-movement*100}% + ${dragX}px),0,0)`}}>
     {renderSlide(items[(index-1+items.length)%items.length],"previous")}
     {renderSlide(item,"current")}
     {renderSlide(items[(index+1)%items.length],"next")}
    </div>
   </div>:<span className={styles.empty}>No recent qualifying reports available.</span>}
   <div className={styles.controls} role="group" aria-label="Intelligence wire controls">
    <span className={styles.counter}>{failed?"Refresh failed":items.length?index+1+"/"+items.length:"—"}</span>
    <button type="button" aria-label="Previous report" onClick={()=>step(-1)} disabled={items.length<2||pointerBusy}><ChevronLeft size={15}/></button>
    <button type="button" aria-label={paused?"Resume rotation":"Pause rotation"} aria-pressed={paused} onClick={()=>setPaused(v=>!v)} disabled={items.length<2}>{paused?<Play size={13}/>:<Pause size={13}/>}</button>
    <button type="button" aria-label="Next report" onClick={()=>step(1)} disabled={items.length<2||pointerBusy}><ChevronRight size={15}/></button>
   </div>
  </div>
  <details className={styles.sourceHealth} aria-label="Live Wire source collection status"><summary>{sourceHealth?"Sources "+sourceHealth.responding+"/"+sourceHealth.total:failed?"Source check unavailable":"Checking sources"}</summary><div>{sourceHealth?<>Checked <time dateTime={sourceHealth.checkedAt} title={sourceHealth.checkedAt}>{sourceHealth.checkedAt.slice(11,16)} UTC</time> · </>:null}Background 5 min / on-page 1 min{failed||staleSources?" · Retained reports may be stale":""}</div></details>
  {expanded&&item&&<div id="intel-wire-details" className={styles.detail}>
   <div className={styles.detailHead}><strong>{item.title}</strong><button type="button" aria-label="Close intelligence brief" onClick={()=>setExpanded(false)}><X size={16}/></button></div>
   <div className={styles.detailMeta}><span className={`${styles.badge} ${badgeClass(item)}`}>{item.status}</span><AssessmentComplete item={item}/><ReportTimestamp date={item.date} kind={item.dateType??"reported"}/>{item.incidentDate&&<ReportTimestamp date={item.incidentDate} kind="incident"/>}</div>
   <p>{item.summary}</p><AssessmentText item={item}/><p><b>Watch next:</b> {item.watch}</p>
   <small>{item.confidence}</small><a href={item.url} target="_blank" rel="noreferrer">Read original source · {item.source}</a>
  </div>}
 </section>;
}
