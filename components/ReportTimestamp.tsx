"use client";
import {useSyncExternalStore} from "react";
import {reportTime,type ReportTimeKind} from "@/lib/report-time";
let now=0,timer:ReturnType<typeof setInterval>|undefined;
const listeners=new Set<()=>void>();
function tick(){now=Date.now();for(const listener of listeners)listener();}
function subscribe(fn:()=>void){listeners.add(fn);if(!timer){tick();timer=setInterval(tick,30_000);}return()=>{listeners.delete(fn);if(!listeners.size){clearInterval(timer);timer=undefined;}};}
const snapshot=()=>now,serverSnapshot=()=>0;
export default function ReportTimestamp({date,kind="reported",className="",compact=false}:{date:string;kind?:ReportTimeKind;className?:string;compact?:boolean}){
 const clock=useSyncExternalStore(subscribe,snapshot,serverSnapshot),t=reportTime(date,kind,clock);
 if(compact)return <span className={"report-timestamp "+className}>{t.valid?<time dateTime={date} title={t.label+" · "+t.absolute}>{kind==="indexed"?"Indexed ":""}{t.relative||t.absolute}</time>:<span>{t.absolute}</span>}</span>;
 return <span className={"report-timestamp "+className}><span>{t.label} · </span>{t.valid?<time dateTime={date}>{t.absolute}</time>:<span>{t.absolute}</span>}{t.relative&&<span className="report-age"> · {t.relative}</span>}</span>;
}
