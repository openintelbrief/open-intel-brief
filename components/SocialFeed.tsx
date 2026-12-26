"use client";
import { useEffect,useRef,useState } from "react";
import Link from "next/link";
import OIBGlobe from "@/components/OIBGlobe";
import { Radio,RefreshCw } from "lucide-react";
import { socialTopics,xSearchLink,type SocialFeed as Feed,type SocialPost } from "@/lib/social";

type XWidgets={widgets?:{createTweet:(id:string,container:HTMLElement,options:Record<string,unknown>)=>Promise<HTMLElement|undefined>}};
let widgetPromise:Promise<XWidgets|null>|null=null;
function getWidgets():Promise<XWidgets|null>{
 const w=window as Window&{twttr?:XWidgets};
 if(w.twttr?.widgets)return Promise.resolve(w.twttr);
 if(widgetPromise)return widgetPromise;
 widgetPromise=new Promise(resolve=>{
  const script=document.createElement("script");script.src="https://platform.twitter.com/widgets.js";script.async=true;
  const finish=()=>resolve(w.twttr?.widgets?w.twttr:null);
  script.onload=finish;script.onerror=()=>resolve(null);
  document.head.appendChild(script);setTimeout(finish,8000);
 });
 return widgetPromise;
}
function XPost({post,embed}:{post:SocialPost;embed:boolean}){
 const ref=useRef<HTMLDivElement>(null); const [failed,setFailed]=useState(false);
 useEffect(()=>{
  if(!embed)return;
  let cancelled=false;
  const target=ref.current;
  if(!target)return;
  getWidgets().then(async w=>{
   if(cancelled||!target)return;
   if(!w?.widgets){setFailed(true);return;}
   try{const result=await w.widgets.createTweet(post.id,target,{theme:"dark",dnt:true,conversation:"none",cards:"hidden",align:"center"});if(!result&&!cancelled)setFailed(true);}
   catch{if(!cancelled)setFailed(true);}
  });
  return()=>{cancelled=true;target.replaceChildren();};
 },[embed,post.id]);
 return <article className="signal-post"><div className="signal-post-head"><div><a href={"https://x.com/"+post.author} target="_blank" rel="noreferrer"><b>{post.name}</b> <span>@{post.author}</span></a><time dateTime={post.createdAt}>{new Date(post.createdAt).toLocaleString("en-AU",{timeZone:"UTC",dateStyle:"medium",timeStyle:"short"})} UTC</time></div><span className="signal-tag">UNVERIFIED</span></div>{embed&&<div className="x-embed" ref={ref}/>} {failed&&embed&&<p className="source-note">Embedded post unavailable. Open the original on X.</p>}<a className="text-link" href={post.url} target="_blank" rel="noreferrer">View original report <OIBGlobe size={24}/></a></article>;
}
export default function SocialFeed({compact=false}:{compact?:boolean}){
 const [feed,setFeed]=useState<Feed|null>(null);const [busy,setBusy]=useState(false);const [error,setError]=useState(false);const [embed,setEmbed]=useState(false);const [attempt,setAttempt]=useState(0);
 useEffect(()=>{
  let cancelled=false;
  const controller=new AbortController();
  async function request(){
   if(document.visibilityState==="hidden")return;
   setBusy(true);setError(false);
   try{const r=await fetch("/api/signals",{signal:controller.signal});if(!r.ok)throw new Error("Feed request failed");const d:Feed=await r.json();if(!cancelled)setFeed(d);}
   catch{if(!cancelled){setError(true);setFeed(null);}}
   finally{if(!cancelled)setBusy(false);}
  }
  request();const timer=window.setInterval(request,300000);
  return()=>{cancelled=true;controller.abort();window.clearInterval(timer);};
 },[attempt]);
 const active=feed?.state==="ready";
 return <section className={"panel signal-panel "+(compact?"signal-compact":"")} aria-label="Unverified social signals">
  <div className="panel-head"><div className="signal-heading"><Radio size={20}/><h2>X / social signals</h2></div><span className="signal-tag">UNVERIFIED</span></div>
  <p className="signal-disclaimer">Third-party reports and allegations. Not independently verified by OIB; never counted as confirmed events or used to assign country risk.</p>
  <div className="signal-status" aria-live="polite"><span className={"signal-lamp "+(active?"connected":"")}/>{busy&&!feed?"Checking connector…":error||feed?.state==="unavailable"?"Feed temporarily unavailable":active?"Connected · checks every 5 minutes":"API not connected"}{active&&feed.checkedAt&&<small>Response: {new Date(feed.checkedAt).toLocaleTimeString("en-AU",{timeZone:"UTC",hour:"2-digit",minute:"2-digit"})} UTC</small>}</div>
  {active&&<><div className="signal-actions"><button className="secondary-btn" onClick={()=>setAttempt(v=>v+1)} disabled={busy}><RefreshCw size={13}/> {busy?"Checking…":"Refresh cached feed"}</button><button className="secondary-btn" onClick={()=>setEmbed(v=>!v)}>{embed?"Hide X embeds":"Load X embeds"}</button></div>{embed&&<p className="source-note">Official X embeds load content from X and may send browser information to X.</p>}{feed.posts.length?<div className="signal-posts">{feed.posts.slice(0,compact?3:10).map(p=><XPost key={p.id} post={p} embed={embed}/>)}</div>:<p className="source-note">No recent matching posts returned. This is not a finding that no events occurred.</p>}</>}
  {!active&&<p className="source-note">Browse the original public discussion on X below. The automatic feed requires publisher configuration; no posts have been invented.</p>}
  <div className="signal-topics">{socialTopics.slice(0,compact?3:undefined).map(t=><a key={t.name} href={xSearchLink(t.query)} target="_blank" rel="noreferrer"><span>{t.name}{!compact&&<small>{t.description}</small>}</span><OIBGlobe/></a>)}</div>
  {compact&&<Link href="/signals" className="primary-link">Open signals desk <OIBGlobe/></Link>}
  {!compact&&<p className="source-note">Public X search links open on X, where you can view the latest available reports. Neither search results nor account verification establish factual accuracy.</p>}
 </section>;
}
