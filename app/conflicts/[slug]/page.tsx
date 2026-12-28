import {Suspense} from "react";
import TransportAdvisories from "@/components/TransportAdvisories";
import SituationSummary from "@/components/SituationSummary";
import {watchRiskOverview} from "@/lib/watch-risk";
import {alertLevels} from "@/lib/alert-levels";
import {topicSummary} from "@/lib/situation-summary";
import type {Metadata} from "next";
import {notFound} from "next/navigation";
import Link from "next/link";
import {conflicts} from "@/lib/conflicts";
import {briefingData} from "@/lib/brief-service";
import LatestUpdates from "@/components/LatestUpdates";
import Briefing from "@/components/Briefing";
import {byCode,countryHref} from "@/lib/countries";
export const dynamic="force-dynamic";
export async function generateMetadata({params}:{params:Promise<{slug:string}>}):Promise<Metadata>{const {slug}=await params;const c=conflicts.find(c=>c.slug===slug);return {title:c?.name??"Conflict monitor",description:c?"Public-source "+c.name+" humanitarian and diplomatic developments, source links and country profiles.":undefined};}
export default async function ConflictPage({params}:{params:Promise<{slug:string}>}){const slug=(await params).slug;const c=conflicts.find(c=>c.slug===slug&&c.href.startsWith("/conflicts"));if(!c)notFound();const d=await briefingData();const codes:readonly string[]=c.countries;const items=d.items.filter(i=>slug==="cuba-us"?i.countries.includes("CU"):i.countries.some(v=>codes.includes(v)));const watch=watchRiskOverview(Date.parse(d.asOf)).find(w=>w.id===slug);const level=alertLevels.find(l=>l.level===watch?.level);return <><div className="hero-row"><div><h1>{c.name}</h1><p className="subtitle">Strategic public reporting and humanitarian context</p></div></div>{watch&&<section className="panel"><div className="panel-head"><h2>Conflict watch rating</h2><b style={{color:level?.color}}>{level?level.level+" · "+level.label:"Unrated"}</b></div><p>{watch.evidence?.reason??"Insufficient recent reviewed evidence."}</p>{watch.evidence&&<p className="source-note"><a className="text-link" href={watch.evidence.url} target="_blank" rel="noreferrer">{watch.evidence.source}</a> · {watch.evidence.date.slice(0,10)} · Provisional, not an official warning.</p>}{slug==="cuba-us"&&<Link className="text-link" href="/alerts?country=CU">Cuba NAL &amp; global GAL assessment</Link>}</section>}<SituationSummary summary={topicSummary(slug,items,Date.parse(d.asOf))}/><Briefing items={items} asOf={d.asOf} place={c.name} available={d.available}/><Suspense fallback={<section className="panel">Checking civil transport advisory references…</section>}><TransportAdvisories codes={c.countries} focusCode={c.code} scopeLabel={c.name}/></Suspense><section className="panel"><h2>Country profiles &amp; primary sources</h2><div className="quick-links">{c.countries.map(code=><Link key={code} href={countryHref(code)}>{byCode(code)?.name??code}</Link>)}</div><p><a className="text-link" href={c.url} target="_blank" rel="noreferrer">{c.source}</a></p><p className="source-note">This is a regional watch, not a battlefield map. It does not provide current tactical locations or estimate casualties. See dated source material for the humanitarian situation.</p></section><LatestUpdates items={items}/></>;}
