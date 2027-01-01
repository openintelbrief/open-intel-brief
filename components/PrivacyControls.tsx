"use client";
import {Analytics} from "@vercel/analytics/next";
import {useState,useEffect} from "react";
type Choice={analytics:boolean;ads:boolean};
const key="oib-privacy-v1";
function read():Choice|null{try{const v=JSON.parse(localStorage.getItem(key)??"null");return v&&typeof v.analytics==="boolean"&&typeof v.ads==="boolean"?v:null;}catch{return null;}}
export function usePrivacy(){const [choice,setChoice]=useState<Choice|null>(null);useEffect(()=>{const update=()=>setChoice(read());update();window.addEventListener("oib-privacy",update);window.addEventListener("storage",update);return()=>{window.removeEventListener("oib-privacy",update);window.removeEventListener("storage",update);};},[]);return choice;}
export default function PrivacyControls(){
 const choice=usePrivacy(),[ready,setReady]=useState(false),[open,setOpen]=useState(false);
 useEffect(()=>{setReady(true);const handler=()=>setOpen(true);window.addEventListener("oib-open-privacy",handler);return()=>window.removeEventListener("oib-open-privacy",handler);},[]);
 function save(value:Choice){try{localStorage.setItem(key,JSON.stringify(value));}catch{}window.dispatchEvent(new Event("oib-privacy"));setOpen(false);}
 return <>{choice?.analytics&&<Analytics beforeSend={event=>{if(!read()?.analytics)return null;try{const u=new URL(event.url,location.origin);u.search="";u.hash="";return {...event,url:u.href};}catch{return null;}}}/>} {ready&&(!choice||open)&&<aside className="privacy-banner" aria-label="Privacy choices"><div><b>Privacy choices</b><p>OIB counts total page requests by broad traffic source without storing visitor identifiers. Local storage remembers your settings. Optional visitor analytics and future advertising are disabled unless accepted. <a href="/privacy">Privacy policy</a></p></div><div className="privacy-actions"><button className="secondary-btn" onClick={()=>save({analytics:false,ads:false})}>Essential only</button><button className="secondary-btn" onClick={()=>save({analytics:true,ads:false})}>Allow analytics</button><button className="primary-link" onClick={()=>save({analytics:true,ads:true})}>Allow optional services</button></div>{choice&&<button className="secondary-btn" onClick={()=>setOpen(false)}>Close</button>}</aside>}</>;
}
export function PrivacyButton(){return <button className="footer-button" onClick={()=>window.dispatchEvent(new Event("oib-open-privacy"))}>Privacy choices</button>;}

