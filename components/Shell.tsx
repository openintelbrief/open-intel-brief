"use client";
import {PrivacyButton} from "@/components/PrivacyControls";
import { useState } from "react";
import NationalWarningBanner from "@/components/NationalWarningBanner";
import AlertIndicator from "@/components/AlertIndicator";
import OIBMark from "@/components/OIBMark";
import OIBGlobe from "@/components/OIBGlobe";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Instagram, Facebook, Youtube, Globe2, LayoutDashboard, Crosshair, Zap, ShieldAlert, TrendingUp, Menu, X, Search, Users, Ship, Map, Archive, Plane } from "lucide-react";
import { searchCountries,countryHref,byCode } from "@/lib/countries";
export const nav = [
  {label:"Global overview",href:"/",icon:LayoutDashboard},
  {label:"Country directory",href:"/countries",icon:Map},
  {label:"Country comparison",href:"/compare",icon:TrendingUp},
  {label:"Geopolitical",href:"/topics/geopolitical",icon:Globe2},
  {label:"Military monitor",href:"/topics/military",icon:Crosshair},
  {label:"Air & maritime advisories",href:"/advisories",icon:Plane},
  {label:"Surface combatants",href:"/naval",icon:Ship},
  {label:"Iran & Hormuz",href:"/topics/iran-hormuz",icon:Ship},
  {label:"Russia–Ukraine war",href:"/topics/russia-ukraine",icon:Crosshair},
  {label:"Energy & infrastructure",href:"/topics/energy",icon:Zap},
  {label:"Incident reports",href:"/incidents",icon:ShieldAlert},
  {label:"Intelligence archive",href:"/archive",icon:Archive},
  {label:"Cyber monitor",href:"/topics/cyber",icon:ShieldAlert},
  {label:"Civil stability",href:"/topics/stability",icon:Users},
  {label:"Economic indicators",href:"/topics/economy",icon:TrendingUp}
];
const socialLinks=[{name:"Instagram",url:"https://www.instagram.com/openintelbrief/",icon:Instagram},{name:"Facebook",url:"https://www.facebook.com/share/1G5MLh9jo7/?mibextid=wwXIfr",icon:Facebook},{name:"X",url:"https://x.com/openintelbrief",icon:null},{name:"YouTube",url:"https://www.youtube.com/@OpenIntelBrief",icon:Youtube}];
function SocialLinks(){return <nav className="oib-social-links" aria-label="Official OIB social media">{socialLinks.map(s=><a key={s.name} href={s.url} target="_blank" rel="noopener noreferrer" aria-label={s.name}>{s.icon?<s.icon size={16} aria-hidden="true"/>:<span aria-hidden="true" className="oib-x">𝕏</span>}<span>{s.name}</span></a>)}</nav>;}
export default function Shell({children}:{children:React.ReactNode}) {
  const path=usePathname(); const [mobile,setMobile]=useState(false); const [query,setQuery]=useState("");
  const country=path.match(/^\/countries\/([a-z]{2})\/?$/i)?.[1];const viewed=country?byCode(country):undefined;
  const active=nav.find(n=>n.href===path||(n.href!=="/"&&path.startsWith(n.href+"/")));
  const matches=query.trim()?searchCountries(query).slice(0,8):[];
  return <div className="shell"><aside className={"sidebar "+(mobile?"sidebar-open":"")}><div className="brand"><Link href="/" className="brand-link" onClick={()=>setMobile(false)}><OIBMark country={viewed?.code} width={94}/><div><strong>OPEN INTEL</strong><small>BRIEF</small></div></Link><button className="mobile-close" onClick={()=>setMobile(false)} aria-label="Close menu"><X size={18}/></button></div><nav aria-label="Main navigation">{nav.map(n=><Link key={n.href} href={n.href} onClick={()=>setMobile(false)} className={"nav-item "+(active?.href===n.href?"active":"")}><n.icon size={18}/><span>{n.label}</span></Link>)}</nav><div className="sidebar-bottom"><div className="system-card"><span className="pulse"/><div><b>Public-source monitor</b><small>Public source data &amp; intelligence</small></div></div><SocialLinks/><div className="sidebar-foot">OPEN SOURCE INTELLIGENCE<br/><span>MONITOR. UNDERSTAND. ANTICIPATE.</span></div></div></aside>{mobile&&<button className="mobile-overlay" aria-label="Close menu" onClick={()=>setMobile(false)}/>}<div className="main-area"><header className="topbar"><button className="menu-toggle" aria-label="Open menu" onClick={()=>setMobile(true)}><Menu size={22}/></button><Link href="/" className="header-brand" aria-label="OIB home" onClick={()=>{setMobile(false);setQuery("");}}><OIBMark country={viewed?.code}/></Link><div className="breadcrumb"><b>{viewed?.name??active?.label??"Intelligence"}</b></div><div className="global-search"><div className="searchbox"><Search size={16}/><input aria-label="Find a country" placeholder="Find a country…" value={query} onChange={e=>setQuery(e.target.value)} onKeyDown={e=>{if(e.key==="Escape")setQuery("");}}/></div>{query.trim()&&<div className="search-results">{matches.length?matches.map(c=><Link href={countryHref(c.code)} key={c.code} onClick={()=>setQuery("")}>{c.name}<small>{c.code} <OIBGlobe country={c.code} size={23}/></small></Link>):<span>No matching countries</span>}<Link href={"/countries?q="+encodeURIComponent(query)} onClick={()=>setQuery("")}>View all results <OIBGlobe size={24}/></Link></div>}</div><AlertIndicator country={viewed?.code}/></header><main className="content">{(path==="/"||viewed)&&<NationalWarningBanner key={viewed?.code??"global"} country={viewed?.code}/>}{children}<footer><div className="footer-links"><Link href="/about">About</Link><Link href="/contact">Contact</Link><Link href="/privacy">Privacy policy</Link><Link href="/methodology">Methodology</Link><PrivacyButton/></div><SocialLinks/><span>OPEN INTEL BRIEF · BUILD 0.8.0</span></footer></main></div></div>;
}
