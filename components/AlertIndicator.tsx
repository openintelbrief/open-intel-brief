"use client";
import {useEffect,useState} from "react";
import Link from "next/link";
import {alertLevels} from "@/lib/alert-levels";
import type {AlertSnapshot} from "@/lib/alert";
type Payload={global:AlertSnapshot;country:AlertSnapshot|null};
export default function AlertIndicator({country}:{country?:string}){
 const [data,setData]=useState<Payload|null>(null),[failed,setFailed]=useState(false);
 useEffect(()=>{
  const controller=new AbortController();let timer:ReturnType<typeof setInterval>;
  setData(null);setFailed(false);
  async function refresh(){try{const r=await fetch("/api/alert"+(country?"?country="+encodeURIComponent(country):""),{signal:controller.signal});if(!r.ok)throw Error("Alert unavailable");const result=await r.json();if(!controller.signal.aborted){setData(result);setFailed(false);}}catch{if(!controller.signal.aborted){setData(null);setFailed(true);}}}
  refresh();timer=setInterval(refresh,3600000);return()=>{controller.abort();clearInterval(timer);};
 },[country]);
 const global=data?.global,local=data?.country?.country===country?data?.country:null;
 const level=alertLevels.find(l=>l.level===global?.level);
 const localLevel=alertLevels.find(l=>l.level===local?.level);
 const primary=country?localLevel:level;
 const unavailable=!primary;
 return <Link className="alert-header" href={"/alerts"+(country?"?country="+country.toLowerCase()+"#country-alert":"")} aria-label={"Global alert level: "+(level?level.level+" "+level.label:"not assessed")+(country?"; national alert: "+(localLevel?localLevel.level+" "+localLevel.label:"not assessed"):"")}>
  <span className="alert-header-label">{country?"NATIONAL ALERT":"GLOBAL ALERT"}</span>
  <span className="alert-header-main" style={{color:primary?.color}}><span className="alert-dot" aria-hidden="true"/>{unavailable?<span style={{fontSize:10,whiteSpace:"normal"}}>{data?"Insufficient data":failed?"Rating unavailable":"Checking rating"}</span>:<>{country?"NAL":"GAL"} {primary.level} <span className="alert-header-word">{primary.label}</span></>}</span>
  <span className="alert-header-scale" aria-hidden="true">{alertLevels.map(l=><i key={l.level} style={{background:l.color,opacity:l.level===primary?.level?1:.24}}/>)}</span>
  {country&&<span className="alert-header-country" style={{color:level?.color}}>{level?"GAL "+level.level:"GAL: no rating"}{local?.level!=null?" · "+(local.baselineOnly?"Baseline":local.confidence.split(" confidence")[0]):""}</span>}
 </Link>;
}
