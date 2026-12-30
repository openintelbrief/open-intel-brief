"use client";
import {PrivacyButton} from "@/components/PrivacyControls";
import { useEffect,useRef,useState } from "react";
import NationalWarningBanner from "@/components/NationalWarningBanner";
import AlertIndicator from "@/components/AlertIndicator";
import OIBMark from "@/components/OIBMark";
import OIBGlobe from "@/components/OIBGlobe";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Instagram, Facebook, Youtube, Globe2, LayoutDashboard, Zap, ShieldAlert, Menu, X, Search, Map, Archive } from "lucide-react";
import { searchCountries,countryHref,byCode } from "@/lib/countries";
import {navigation,navigationFor,sectionTabs} from "@/lib/navigation";
import {conflicts} from "@/lib/conflicts";
const pageTitles:Record<string,string>={
 "/":"Global",
 "/countries":"Country directory",
 "/compare":"Country comparison",
 "/topics/geopolitical":"Geopolitics & security",
 "/topics/military":"Military monitor",
 "/topics/energy":"Energy & infrastructure",
 "/topics/economy":"Economic indicators",
 "/topics/cyber":"Cyber monitor",
 "/topics/stability":"Civil stability",
 "/topics/iran-hormuz":"Iran & Strait of Hormuz",
 "/topics/russia-ukraine":"Russia–Ukraine war",
 "/advisories":"Air & maritime advisories",
 "/naval":"Surface combatants",
 "/incidents":"Incident reports",
 "/archive":"Intelligence archive",
 "/alerts":"Alert assessment",
 "/signals":"Signals desk",
 "/about":"About OIB",
 "/contact":"Contact & corrections",
 "/privacy":"Privacy & cookies",
 "/methodology":"Methodology"
};
const icons={home:LayoutDashboard,countries:Map,security:Globe2,economy:Zap,civil:ShieldAlert,archive:Archive};
const socialLinks=[{name:"Instagram",url:"https://www.instagram.com/openintelbrief/",icon:Instagram},{name:"Facebook",url:"https://www.facebook.com/share/1G5MLh9jo7/?mibextid=wwXIfr",icon:Facebook},{name:"X",url:"https://x.com/openintelbrief",icon:null},{name:"YouTube",url:"https://www.youtube.com/@OpenIntelBrief",icon:Youtube}];
function SocialLinks(){return <nav className="oib-social-links" aria-label="Official OIB social media">{socialLinks.map(s=><a key={s.name} href={s.url} target="_blank" rel="noopener noreferrer" aria-label={s.name}>{s.icon?<s.icon size={16} aria-hidden="true"/>:<span aria-hidden="true" className="oib-x">𝕏</span>}<span>{s.name}</span></a>)}</nav>;}
export default function Shell({children}:{children:React.ReactNode}) {
  const path=usePathname(); const home=path==="/"; const [mobile,setMobile]=useState(false); const [query,setQuery]=useState(""); const [searchOpen,setSearchOpen]=useState(false);
  const searchInput=useRef<HTMLInputElement>(null),searchToggle=useRef<HTMLButtonElement>(null);
  useEffect(()=>{if(searchOpen)searchInput.current?.focus();},[searchOpen]);
  function closeSearch(){setSearchOpen(false);setQuery("");}
  const country=path.match(/^\/countries\/([a-z]{2})\/?$/i)?.[1];const viewed=country?byCode(country):undefined;
  const active=navigationFor(path);const tabs=sectionTabs(path);const currentLabel=active?.tabs.find(t=>t.href===path)?.label;const conflictLabel=conflicts.find(c=>c.href===path)?.name;
  const pageTitle=viewed?.name??pageTitles[path]??conflictLabel??(currentLabel==="Overview"?active?.label:currentLabel)??active?.label??"Intelligence";const headerTitled=!!(viewed||pageTitles[path]||conflictLabel);
  const matches=query.trim()?searchCountries(query).slice(0,8):[];
  return <div className="shell"><aside className={"sidebar "+(mobile?"sidebar-open":"")}><div className="brand"><Link href="/" className="brand-link" onClick={()=>setMobile(false)}><OIBMark country={viewed?.code} width={94}/><div><strong>OPEN INTEL</strong><small>BRIEF</small></div></Link><button className="mobile-close" onClick={()=>setMobile(false)} aria-label="Close menu"><X size={18}/></button></div><nav aria-label="Main navigation">{navigation.map(n=>{const Icon=icons[n.id];return <Link key={n.id} href={n.href} onClick={()=>setMobile(false)} aria-current={active?.id===n.id?(path===n.href?"page":"location"):undefined} className={"nav-item "+(active?.id===n.id?"active":"")}><Icon size={18} aria-hidden="true"/><span>{n.label}</span></Link>})}</nav><div className="sidebar-bottom"><div className="system-card"><span className="pulse"/><div><b>Public-source monitor</b><small>Public source data &amp; intelligence</small></div></div><SocialLinks/><div className="sidebar-foot">OPEN SOURCE INTELLIGENCE<br/><span>MONITOR. UNDERSTAND. ANTICIPATE.</span></div></div></aside>{mobile&&<button className="mobile-overlay" aria-label="Close menu" onClick={()=>setMobile(false)}/>}<div className="main-area"><header className="topbar home-topbar"><button className="menu-toggle" aria-label="Open menu" onClick={()=>{setMobile(true);closeSearch();}}><Menu size={22}/></button><Link href="/" className="header-brand" aria-label="OIB home" onClick={()=>{setMobile(false);closeSearch();}}><OIBMark country={viewed?.code}/></Link><div className={"breadcrumb home-breadcrumb"+(pageTitle.length>20?" page-title-long":"")} title={pageTitle}><b>{pageTitle.toUpperCase()}</b></div><div className={"global-search home-search"+(searchOpen?" home-search-open":"")}><button ref={searchToggle} type="button" className="home-search-toggle" aria-label={searchOpen?"Close country search":"Open country search"} aria-expanded={searchOpen} aria-controls="oib-home-search-panel" onClick={()=>{if(searchOpen)closeSearch();else setSearchOpen(true);}}>{searchOpen?<X size={18}/>:<Search size={19}/>}</button><div className="country-search-panel" id="oib-home-search-panel"><div className="searchbox"><Search size={16}/><input ref={searchInput} aria-label="Find a country" placeholder="Find a country…" value={query} onChange={e=>setQuery(e.target.value)} onKeyDown={e=>{if(e.key==="Escape"){closeSearch();if(searchOpen)searchToggle.current?.focus();}}}/></div>{query.trim()&&<div className="search-results">{matches.length?matches.map(c=><Link href={countryHref(c.code)} key={c.code} onClick={closeSearch}>{c.name}<small>{c.code} <OIBGlobe country={c.code} size={23}/></small></Link>):<span>No matching countries</span>}<Link href={"/countries?q="+encodeURIComponent(query)} onClick={closeSearch}>View all results <OIBGlobe size={24}/></Link></div>}</div></div><AlertIndicator country={viewed?.code}/></header><main className={"content"+(home?" home-content":"")+(headerTitled&&!home?" header-titled":"")}>{tabs.length>0&&<nav className="section-tabs" aria-label={active?.label+" navigation"}>{tabs.map(t=><Link key={t.href} href={t.href} aria-current={path===t.href?"page":undefined} className={path===t.href||(conflictLabel&&t.href.endsWith("#conflict-watches"))?"section-tab-active":""}>{t.label}</Link>)}</nav>}{viewed&&<NationalWarningBanner key={viewed.code} country={viewed.code}/>}{children}<footer><div className="footer-links"><Link href="/about">About</Link><Link href="/contact">Contact</Link><Link href="/privacy">Privacy policy</Link><Link href="/methodology">Methodology</Link><PrivacyButton/></div><SocialLinks/><span>OPEN INTEL BRIEF · BUILD 0.8.0</span></footer></main></div></div>;
}
