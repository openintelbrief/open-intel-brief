import {priorityCountries} from "@/lib/priority-countries";
import TransportAdvisories from "@/components/TransportAdvisories";
import {Suspense,type ReactNode} from "react";
import WatchRiskOverview from "@/components/WatchRiskOverview";
import {GlobalDevelopments} from "@/components/SituationSummary";
import IntelWire from "@/components/IntelWire";
import {WireMapProvider} from "@/components/WireMapSync";
import HomePriorityStack from "@/components/HomePriorityStack";
import {presentLiveWire} from "@/lib/wire-presentation";
import type {BriefItem} from "@/lib/brief";
import {breakingPublisherFeed} from "@/lib/wire-source-service";
import {globalDevelopments} from "@/lib/situation-summary";
import Briefing from "@/components/Briefing";
import LatestUpdates from "@/components/LatestUpdates";
import CountryCompare from "@/components/CountryCompare";
import {comparisonData,riskComparisonData} from "@/lib/comparison";
import {briefingData} from "@/lib/brief-service";
import {inWindow} from "@/lib/brief";
import Link from "next/link";
import OIBGlobe from "@/components/OIBGlobe";
import NewsFeed from "@/components/NewsFeed";
import WorldMap from "@/components/WorldMap";
import { countries,regions,countryHref } from "@/lib/countries";
export const dynamic="force-dynamic";
export const metadata={title:"Global intelligence overview",description:"Daily global intelligence briefs, National Alert Level map, country comparisons, cybersecurity, fuel supply and conflict watchlists."};
function HomeSection({title,children}:{title:string;children:ReactNode}){
 return <details className="home-secondary"><summary><span>{title}</span><span className="home-secondary-chevron" aria-hidden="true"/></summary><div className="home-secondary-body">{children}</div></details>;
}
export default async function Home(){const [d,leads]=await Promise.all([briefingData().catch(()=>({asOf:new Date().toISOString(),news:undefined,incidents:undefined,available:false,items:[] as BriefItem[]})),breakingPublisherFeed().catch(()=>[])]);const {items:wire}=await presentLiveWire(Date.parse(d.asOf),leads);return <div className="home-overview"><h1 className="sr-only">Global overview</h1>
<WireMapProvider initialItems={wire}><HomePriorityStack main={<><GlobalDevelopments items={globalDevelopments(d.items,Date.parse(d.asOf))}/><div className="home-world-map"><WorldMap items={d.items} asOf={d.asOf}/></div><WatchRiskOverview now={Date.parse(d.asOf)} compact/></>}><IntelWire initialItems={wire}/></HomePriorityStack></WireMapProvider>
<div className="home-secondary-stack">
<HomeSection title="Today's intelligence brief"><Briefing items={d.items} asOf={d.asOf} available={d.available}/></HomeSection>
<HomeSection title="Global newswire & archive"><NewsFeed compact initialData={d.news}/><details className="disclosure-note"><summary>Latest updates</summary><LatestUpdates items={d.items}/></details><Link className="text-link archive-entry-link" href="/archive">Search intelligence archive <OIBGlobe/></Link></HomeSection>
<HomeSection title="Air & maritime advisories"><Suspense fallback={<section className="panel"><Link href="/advisories">Air &amp; maritime advisories</Link></section>}><TransportAdvisories compact/></Suspense></HomeSection>
<HomeSection title="Reporting activity"><div className="metric-grid live-metrics">{[{label:"Reports · 24h",days:1,filter:()=>true},{label:"Cyber · 7 days",days:7,filter:(i:typeof d.items[number])=>i.topic==="Cyber"},{label:"Energy · 7 days",days:7,filter:(i:typeof d.items[number])=>i.topic==="Energy"}].map(m=>{const now=Date.parse(d.asOf);const rows=inWindow(d.items,m.days,now).filter(m.filter);const prior=inWindow(d.items,m.days,now-m.days*86400000).filter(m.filter);return <div className="metric-card" key={m.label}><div className="metric-top">{m.label}</div><div className="metric-value">{rows.length||"—"}</div><p className="metric-change">{prior.length?(rows.length-prior.length>0?"+":"")+(rows.length-prior.length)+" vs previous report window":"Prior window coverage insufficient"}</p><div className="metric-bottom">{rows[0]?.title??"No matching reports in connected sources"}</div></div>})}</div></HomeSection><HomeSection title="Country comparison"><CountryCompare data={comparisonData()} risk={riskComparisonData(Date.parse(d.asOf))}/></HomeSection><HomeSection title="Regional directory & priority countries"><div className="dashboard-grid overview-bottom"><section className="panel"><div className="panel-head"><h2>Regional directory</h2></div>{regions.map(r=><div className="region-row" key={r}><div className="region-info"><b>{r}</b><small>{countries.filter(c=>c.region===r).length} country profiles</small></div><Link href={"/countries?region="+encodeURIComponent(r)} className="text-link">Browse <OIBGlobe region={r}/></Link></div>)}</section><section className="panel"><div className="panel-head"><h2>Priority country profiles</h2></div><p className="source-note">Conflict and crisis watches, ranked by 7-day report counts, plus eight other most-reported countries. Counts are not risk ratings.</p><div className="quick-links">{priorityCountries(d.items,Date.parse(d.asOf)).map(({code,count,watch})=>{const c=countries.find(c=>c.code===code)!;return <Link key={code} href={countryHref(code)}>{c.name} · {count} <OIBGlobe country={c.code}/><span className="sr-only">{watch?"Conflict or crisis watch":"High reporting volume"}</span></Link>})}</div></section></div></HomeSection></div></div>;}
