"use client";

import { useState } from "react";
import { Activity, AlertTriangle, Bell, ChevronDown, Crosshair, Globe2, LayoutDashboard, Menu, Radio, Search, ShieldAlert, Ship, TrendingUp, X, Zap } from "lucide-react";

const nav = [
  { label: "Global overview", icon: LayoutDashboard },
  { label: "Geopolitical", icon: Globe2 },
  { label: "Military monitor", icon: Crosshair },
  { label: "Energy & infrastructure", icon: Zap },
  { label: "Cyber monitor", icon: ShieldAlert },
  { label: "Economic indicators", icon: TrendingUp }
];
const regions = [
  ["Europe", "Security, energy and political risk", "Elevated", "high"],
  ["Middle East", "Regional conflict and shipping exposure", "High", "critical"],
  ["Indo-Pacific", "Strategic competition and maritime activity", "Watch", "watch"],
  ["Africa", "Political and infrastructure pressures", "Watch", "watch"],
  ["Americas", "Economic and domestic developments", "Monitoring", "normal"]
];
const priorities = [
  { title: "Strait of Hormuz", type: "Maritime chokepoint", status: "Priority watch", icon: Ship },
  { title: "Global cyber activity", type: "Cyber security", status: "Monitoring", icon: ShieldAlert },
  { title: "Strategic energy supply", type: "Energy security", status: "Monitoring", icon: Zap }
];

export default function Home() {
  const [active, setActive] = useState("Global overview");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [query, setQuery] = useState("");
  return <main className="shell">
    <aside className={`sidebar ${mobileOpen ? "sidebar-open" : ""}`}>
      <div className="brand"><div className="brand-mark">OI<i /></div><div><strong>OPEN INTEL</strong><small>BRIEF</small></div><button className="mobile-close" onClick={() => setMobileOpen(false)} aria-label="Close menu"><X size={18}/></button></div>
      <div className="workspace-label">INTELLIGENCE PLATFORM</div>
      <nav>{nav.map(item => { const Icon = item.icon; return <button key={item.label} className={active === item.label ? "nav-item active" : "nav-item"} onClick={() => { setActive(item.label); setMobileOpen(false); }}><Icon size={17}/><span>{item.label}</span>{item.label === "Military monitor" && <i className="nav-dot"/>}</button>; })}</nav>
      <div className="sidebar-bottom"><div className="system-card"><span className="pulse"/><div><b>Platform status</b><small>Initial build · Data feeds pending</small></div></div><div className="sidebar-foot">OPEN SOURCE INTELLIGENCE<br/><span>MONITOR. UNDERSTAND. ANTICIPATE.</span></div></div>
    </aside>
    <section className="main-area">
      <header className="topbar"><button className="menu-toggle" onClick={() => setMobileOpen(true)} aria-label="Open menu"><Menu size={20}/></button><div className="breadcrumb">INTELLIGENCE <span>/</span> <b>{active.toUpperCase()}</b></div><div className="top-actions"><div className="searchbox"><Search size={15}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search countries, events..." /></div><button className="icon-button" aria-label="Notifications"><Bell size={18}/><i/></button><div className="avatar">OI</div></div></header>
      <div className="content">
        <div className="eyebrow"><span className="live-dot"/> GLOBAL SITUATION ROOM <span className="eyebrow-line"/></div>
        <div className="hero-row"><div><h1>{active}</h1><p className="subtitle">A consolidated view of geopolitical, military, economic and infrastructure risk.</p></div><button className="date-button">GLOBAL VIEW <ChevronDown size={14}/></button></div>
        <div className="notice"><AlertTriangle size={16}/><p><b>Development preview.</b> Dashboard figures and event cards are illustrative placeholders, not live intelligence or verified current assessments.</p></div>
        <div className="section-heading"><div><span className="section-kicker">01 / SITUATION SNAPSHOT</span><h2>Global indicators</h2></div><span className="muted">DATA CONNECTORS NOT YET CONFIGURED</span></div>
        <div className="metric-grid">
          <Metric title="Countries monitored" value="195" note="Planned country coverage" icon={<Globe2 size={18}/>} trend="Coverage target"/>
          <Metric title="Active watch areas" value="05" note="Regional monitoring groups" icon={<Radio size={18}/>} trend="Illustrative"/>
          <Metric title="Priority watchlists" value="03" note="Strategic topics configured" icon={<Crosshair size={18}/>} trend="Initial scope"/>
          <Metric title="Verified live feeds" value="00" note="Awaiting source integration" icon={<Activity size={18}/>} trend="Not connected"/>
        </div>
        <div className="dashboard-grid">
          <section className="panel"><div className="panel-head"><div><span className="section-kicker">02 / REGIONAL PICTURE</span><h2>Regional watch</h2></div><span className="tiny-tag">FRAMEWORK PREVIEW</span></div>
            <div className="region-list">{regions.map((r,i) => <div className="region-row" key={r[0]}><div className="region-index">0{i+1}</div><div className="region-info"><b>{r[0]}</b><small>{r[1]}</small></div><span className={`status status-${r[3]}`}>{r[2]}</span></div>)}</div>
            <div className="panel-foot">Regional labels are placeholders pending a defined assessment methodology and source-backed data.</div>
          </section>
          <section className="panel"><div className="panel-head"><div><span className="section-kicker">03 / STRATEGIC PRIORITIES</span><h2>Priority watchlists</h2></div><Crosshair size={18} className="head-icon"/></div>
            <div className="watch-list">{priorities.map(w => { const Icon = w.icon; return <div className="watch-row" key={w.title}><div className="watch-icon"><Icon size={17}/></div><div className="watch-info"><b>{w.title}</b><small>{w.type}</small></div><span className="status status-watch">{w.status}</span></div>; })}</div>
            <div className="panel-foot">Priority topics reflect planned product scope, not a real-time threat judgement.</div>
          </section>
        </div>
        <div className="bottom-grid">
          <section className="panel"><div className="panel-head"><div><span className="section-kicker">04 / GEOSPATIAL</span><h2>World situation map</h2></div><span className="tiny-tag">COMING NEXT</span></div><div className="map-placeholder"><div className="map-grid"/><div className="map-orbit orbit-one"/><div className="map-orbit orbit-two"/><Globe2 size={62} strokeWidth={0.8}/><b>GLOBAL MAP MODULE</b><small>Country layers · Events · Strategic infrastructure</small></div></section>
          <section className="panel"><div className="panel-head"><div><span className="section-kicker">05 / INTELLIGENCE FEED</span><h2>Latest briefs</h2></div><span className="tiny-tag">AWAITING FEEDS</span></div><div className="empty-feed"><div className="empty-icon"><Radio size={20}/></div><b>No verified briefs yet</b><p>Source ingestion will populate this feed with attributed events, timestamps and confidence labels.</p></div></section>
        </div>
        <footer><span>OPEN INTEL BRIEF <i>•</i> BUILD 0.1.0</span><span>PUBLIC-SOURCE INTELLIGENCE · SOURCE ATTRIBUTION REQUIRED</span></footer>
      </div>
    </section>
  </main>;
}
function Metric({title,value,note,icon,trend}:{title:string;value:string;note:string;icon:React.ReactNode;trend:string}) {
  return <div className="metric-card"><div className="metric-top"><span>{title}</span><div className="metric-icon">{icon}</div></div><div className="metric-value">{value}</div><div className="metric-bottom"><span>{note}</span><small>{trend}</small></div></div>;
}