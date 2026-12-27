import {Suspense} from "react";
import TransportAdvisories from "@/components/TransportAdvisories";
import SituationSummary from "@/components/SituationSummary";
import {countrySummary} from "@/lib/situation-summary";
import CountryRiskRadar from "@/components/CountryRiskRadar";
import {calculateAlert,getAlertEvidence} from "@/lib/alert";
import {riskPointsFromDomains} from "@/lib/comparison-axes";
import CountryAlertCard from "@/components/CountryAlertCard";
import Briefing from "@/components/Briefing";
import LatestUpdates from "@/components/LatestUpdates";
import {briefingData} from "@/lib/brief-service";
import {scopeBrief} from "@/lib/brief";
import {economicSnapshot} from "@/lib/economic-snapshot";
import {intelSnapshot} from "@/lib/intel-snapshot";
import {conflicts} from "@/lib/conflicts";
export const dynamic="force-dynamic";
import type {Metadata} from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { byCode,countries } from "@/lib/countries";
import CountryIntelDashboard from "@/components/CountryIntelDashboard";
import NewsFeed from "@/components/NewsFeed";
import EconomicDashboard from "@/components/EconomicDashboard";
export function generateStaticParams(){return countries.map(c=>({code:c.code.toLowerCase()}));}
export async function generateMetadata({params}:{params:Promise<{code:string}>}):Promise<Metadata>{const c=byCode((await params).code);return {title:c?c.name+" intelligence dashboard":"Country not found",alternates:c?{canonical:"/countries/"+c.code.toLowerCase()}:undefined,description:c?c.name+" country intelligence: recent public-source briefings, cyber incidents, economic indicators, energy security and civil stability.":undefined};}
export default async function CountryPage({params}:{params:Promise<{code:string}>}) {
 const c=byCode((await params).code);if(!c)notFound();const d=await briefingData();const items=scopeBrief(d.items,c.code),economics=economicSnapshot(c.code),now=Date.parse(d.asOf),alert=calculateAlert(getAlertEvidence(),now,c.code);
 return <><Link href="/countries" className="text-link">← Country directory</Link><div className="hero-row country-hero"><div className="country-hero-identity"><h1>{c.name}</h1><p className="subtitle">{c.region} · ISO country code {c.code}</p><span className="country-code large-code">{c.code}</span></div><CountryRiskRadar name={c.name} code={c.code} points={riskPointsFromDomains(alert.domains)}/></div><SituationSummary summary={countrySummary(c.code,c.name,items,economics,Date.parse(d.asOf))}/><CountryAlertCard code={c.code} name={c.name} data={alert}/><Briefing items={items} asOf={d.asOf} place={c.name} available={d.available}/>{conflicts.filter(w=>(w.countries as readonly string[]).includes(c.code)).map(w=><Link className="primary-link conflict-country-link" key={w.slug} href={w.href}>{w.name} · conflict watch</Link>)}<Suspense fallback={<section className="panel">Checking civil transport advisory references…</section>}><TransportAdvisories code={c.code}/></Suspense><EconomicDashboard code={c.code} initialData={economics}/><CountryIntelDashboard code={c.code} initialMetrics={intelSnapshot(c.code)} initialIncidents={d.incidents}/><LatestUpdates items={items}/><div className="country-news"><NewsFeed country={c.code} compact initialData={d.news}/></div></>;
}
