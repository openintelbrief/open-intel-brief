"use client";
import {useEffect,useState} from "react";
import {IntelCard} from "./CountryIntelDashboard";
type Kev={state:string;count?:number;date?:string;added30?:number;recent?:{period:string;value:number}[]};
export default function CyberPulse(){
 const [data,setData]=useState<Kev|null>(null);
 useEffect(()=>{const c=new AbortController();fetch("/api/cyber",{signal:c.signal}).then(r=>r.json()).then(d=>{if(!c.signal.aborted)setData(d);}).catch(()=>{if(!c.signal.aborted)setData({state:"unavailable"});});return()=>c.abort();},[]);
 const ok=data?.state==="reported"&&typeof data.count==="number"&&!!data.date;const href="https://www.cisa.gov/known-exploited-vulnerabilities-catalog";
 return <section className="panel intel-domain"><div className="panel-head"><h2>Global known-exploitation catalogue</h2><span className="status status-normal">CISA · hourly cache</span></div><div className="intel-grid"><IntelCard loading={!data} metric={{id:"kev",title:"Known exploited vulnerabilities",domain:"cyber",unit:"catalogue entries",source:"CISA KEV",href,note:"Known exploited vulnerabilities listed by CISA, not attacks or affected companies.",points:ok?[{period:data!.date!,value:data!.count!}]:[],state:ok?"reported":data?"error":"unavailable",mode:"automatic"}}/><IntelCard loading={!data} metric={{id:"kev-new",title:"Recent catalogue additions",domain:"cyber",unit:"entries added per day",source:"CISA KEV",href,note:"Latest published addition dates. Entries added in rolling 30-day window: "+(ok?data!.added30:"unavailable")+". Not a count of incidents.",points:ok?data!.recent??[]:[],state:ok?"reported":data?"error":"unavailable",mode:"automatic"}}/></div></section>;
}
