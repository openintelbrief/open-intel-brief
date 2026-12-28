"use client";
import {useState,type ReactNode} from "react";
import NationalWarningBanner from "@/components/NationalWarningBanner";
export default function HomePriorityStack({children}:{children:ReactNode}){
 const [critical,setCritical]=useState(false);
 const wire=<div key="wire" className="home-wire-slot">{children}</div>;
 const warnings=<NationalWarningBanner key="global-warnings" onPriorityChange={setCritical}/>;
 // Reorder the actual DOM, not just visual CSS order, for keyboard and screen-reader consistency.
 return <div className="home-priority-stack">{critical?[warnings,wire]:[wire,warnings]}</div>;
}
