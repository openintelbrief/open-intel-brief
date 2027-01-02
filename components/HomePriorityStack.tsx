"use client";
import {useState,type ReactNode} from "react";
import NationalWarningBanner from "@/components/NationalWarningBanner";
export default function HomePriorityStack({children,main}:{children:ReactNode;main?:ReactNode}){
 const [critical,setCritical]=useState(false),[civilNotice,setCivilNotice]=useState(false);
 return <div className="home-priority-stack">
  <div className="home-wire-slot">{children}</div>
  <div className="home-primary-content">{main}</div>
  <details className="home-secondary home-warning-section">
   <summary><span>Public emergency warnings</span>{(civilNotice||critical)&&<span className="home-warning-active" role="status">{civilNotice?"Civil warning reported":"Extreme warning active"}</span>}<span className="home-secondary-chevron" aria-hidden="true"/></summary>
   <div className="home-secondary-body"><NationalWarningBanner onPriorityChange={setCritical} onCivilNoticeChange={setCivilNotice}/></div>
  </details>
 </div>;
}
