import WatchRiskOverview from "@/components/WatchRiskOverview";
import SituationSummary from "@/components/SituationSummary";
import {topicSummary} from "@/lib/situation-summary";
import Briefing from "@/components/Briefing";
import LatestUpdates from "@/components/LatestUpdates";
import CountryCompare from "@/components/CountryCompare";
import {comparisonData} from "@/lib/comparison";
import {briefingData} from "@/lib/brief-service";
import {inWindow} from "@/lib/brief";
import Link from "next/link";
import OIBGlobe from "@/components/OIBGlobe";
import NewsFeed from "@/components/NewsFeed";
import WorldMap from "@/components/WorldMap";
import { countries,regions,countryHref } from "@/lib/countries";
export const dynamic="force-dynamic";
export const metadata={title:"Global intelligence overview",description:"Daily global intelligence briefs, reported events heatmap, country comparisons, cybersecurity, fuel supply and conflict watchlists."};
export default async function Home(){const d=await briefingData();return <><div className="hero-row"><div><h1>Global overview</h1><p className="subtitle">Geopolitical, economic and infrastructure intelligence.</p></div><Link className="primary-link" href="/countries">Explore countries <OIBGlobe/></Link></div><SituationSummary summary={topicSummary("global",d.items,Date.parse(d.asOf))}/><WatchRiskOverview now={Date.parse(d.asOf)}/><Briefing items={d.items} asOf={d.asOf} available={d.available}/><div className="situation-grid overview-map"><WorldMap items={d.items} asOf={d.asOf}/><NewsFeed compact initialData={d.news}/></div><div className="metric-grid live-metrics">{[{label:"Reports · 24h",days:1,filter:()=>true},{label:"Cyber · 7 days",days:7,filter:(i:typeof d.items[number])=>i.topic==="Cyber"},{label:"Energy · 7 days",days:7,filter:(i:typeof d.items[number])=>i.topic==="Energy"}].map(m=>{const now=Date.parse(d.asOf);const rows=inWindow(d.items,m.days,now).filter(m.filter);const prior=inWindow(d.items,m.days,now-m.days*86400000).filter(m.filter);return <div className="metric-card" key={m.label}><div className="metric-top">{m.label}</div><div className="metric-value">{rows.length||"—"}</div><p className="metric-change">{prior.length?(rows.length-prior.length>0?"+":"")+(rows.length-prior.length)+" vs previous report window":"Prior window coverage insufficient"}</p><div className="metric-bottom">{rows[0]?.title??"No matching reports in connected sources"}</div></div>})}</div><div className="dashboard-grid overview-bottom"><CountryCompare data={comparisonData()}/><LatestUpdates items={d.items}/></div><div className="dashboard-grid overview-bottom"><section className="panel"><div className="panel-head"><h2>Regional directory</h2></div>{regions.map(r=><div className="region-row" key={r}><div className="region-info"><b>{r}</b><small>{countries.filter(c=>c.region===r).length} country profiles</small></div><Link href={"/countries?region="+encodeURIComponent(r)} className="text-link">Browse <OIBGlobe region={r}/></Link></div>)}</section><section className="panel"><div className="panel-head"><h2>Priority country profiles</h2></div><div className="quick-links">{["AU","US","CN","GB","RU","UA","IR","JP","IN","SA","AE"].map(code=>{const c=countries.find(c=>c.code===code)!;return <Link key={code} href={countryHref(code)}>{c.name} <OIBGlobe country={c.code}/></Link>})}</div></section></div></>;}
