"use client";
import {useEffect,useState,useRef} from "react";
import Script from "next/script";
import {usePrivacy} from "./PrivacyControls";
// Only use after AdSense approval, site owner has configured Google's certified CMP where required,
// and auto ads are disabled. A local opt-in is not a substitute for Google's consent requirements.
export default function AdSlot({slot}:{slot?:string}){
 const choice=usePrivacy(),[loaded,setLoaded]=useState(false),pushed=useRef(false);
 const enabled=process.env.NEXT_PUBLIC_ADS_ENABLED==="true"&&!!slot&&/^\d+$/.test(slot)&&!!choice?.ads;
 useEffect(()=>{if(!enabled||!loaded||pushed.current)return;try{const w=window as unknown as {adsbygoogle?:unknown[]};(w.adsbygoogle=w.adsbygoogle??[]).push({});pushed.current=true;}catch{}},[enabled,loaded]);
 useEffect(()=>{if(!enabled)pushed.current=false;},[enabled]);
 if(!enabled)return null;
 return <aside className="oib-ad" aria-label="Advertisement"><span>Advertisement</span><Script id="oib-adsense" strategy="afterInteractive" src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-6228824112663664" crossOrigin="anonymous" onReady={()=>setLoaded(true)}/><ins className="adsbygoogle" style={{display:"block",minHeight:90}} data-ad-client="ca-pub-6228824112663664" data-ad-slot={slot} data-ad-format="horizontal" data-full-width-responsive="true"/></aside>;
}
