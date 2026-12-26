import ReportTimestamp from "@/components/ReportTimestamp";
import NavalHistoryMap from "@/components/NavalHistoryMap";
import type {Metadata} from "next";
import NavalRegister from "@/components/NavalRegister";
import {navalRegister,historicalEngagements} from "@/lib/naval-register";
import {navalPolicyFeed,recentNavalPolicy} from "@/lib/naval-policy";
import SituationSummary from "@/components/SituationSummary";
import OIBGlobe from "@/components/OIBGlobe";
import {reportGeography} from "@/lib/report-geography";
import Link from "next/link";
export const dynamic="force-dynamic";
export const metadata:Metadata={title:"Surface combatants & maritime policy",description:"Source-attributed global naval register, current maritime policy and procurement reports, and historical engagements."};
export default async function NavalPage(){const d=await navalPolicyFeed(),recent=recentNavalPolicy(d.items);return <><div className="hero-row"><div><h1>Surface combatants</h1><p className="subtitle">Aircraft carriers · major surface vessels · maritime policy</p></div><Link className="primary-link" href="/topics/military">Military monitor</Link></div><SituationSummary summary={{text:"Major navies maintain aircraft carriers and surface fleets to support maritime policy and international partnerships. Recent strategic reporting is separated from archival naval engagements; current vessel positions and operational readiness are not established here.",source:"OIB methodology",url:"/methodology#naval-register",basis:"Coverage note"}}/>
 <section className="panel naval-register"><div className="panel-head"><h2>Maritime policy · last 28 days</h2><span className="status status-normal">Daily refresh</span></div><p className="source-note">Checked {d.checkedAt.slice(0,10)} UTC · public policy, procurement and industrial developments only. Reports do not show current vessel locations, movements or upcoming visits. Older items drop from this section.</p>{recent.length?recent.map(i=><article className="archive-event" key={i.url}><div className="archive-day">{i.published.slice(0,10)}</div><article><div className="archive-event-meta"><span>{reportGeography(i.countries,i.title)}</span><span className="status">{i.dateType==="reviewed"?"Reviewed":"Unreviewed"}</span></div><h3>{i.title}</h3><a href={i.url} className="text-link" target="_blank" rel="noreferrer">{i.source} <OIBGlobe country={i.countries?.[0]}/></a><p className="source-note"><ReportTimestamp date={i.published} kind={i.dateType??"reported"}/></p></article></article>):<p>No eligible recent maritime policy reports in connected sources. This is a coverage gap, not evidence of no activity.</p>}</section>
 <details className="panel"><summary>Historical engagement map · archive only</summary><NavalHistoryMap engagements={historicalEngagements()}/></details><NavalRegister vessels={navalRegister} engagements={historicalEngagements()}/></>;}
