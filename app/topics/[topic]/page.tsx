import {Suspense} from "react";
import TransportAdvisories from "@/components/TransportAdvisories";
import {conflicts} from "@/lib/conflicts";
import WatchRiskOverview from "@/components/WatchRiskOverview";
import SituationSummary from "@/components/SituationSummary";
import {topicSummary} from "@/lib/situation-summary";
import type {Metadata} from "next";
import Briefing from "@/components/Briefing";
import LatestUpdates from "@/components/LatestUpdates";
import IncidentDesk from "@/components/IncidentDesk";
import {briefingData} from "@/lib/brief-service";
import {topicScopes} from "@/lib/news-relevance";
import {scopeBrief} from "@/lib/brief";
import {economicSnapshot} from "@/lib/economic-snapshot";
import {intelSnapshot} from "@/lib/intel-snapshot";
export const dynamic="force-dynamic";
import OIBGlobe from "@/components/OIBGlobe";
import Link from "next/link";
import {notFound} from "next/navigation";
import NewsFeed from "@/components/NewsFeed";
import CyberPulse from "@/components/CyberPulse";
import UkraineMonitor from "@/components/UkraineMonitor";
import TopicIntel from "@/components/TopicIntel";
import type {Domain} from "@/lib/intel";
const topics:Record<string,{title:string;domain:Domain;initial?:string;source?:{title:string;href:string;note:string}}>={
 geopolitical:{title:"Geopolitics & security",domain:"military",source:{title:"UN News",href:"https://news.un.org/en/",note:"Official international developments and humanitarian reporting."}},
 military:{title:"Military monitor",domain:"military",source:{title:"SIPRI military expenditure",href:"https://www.sipri.org/databases/milex",note:"Historical aggregate spending; no live asset locations or deployment tracks."}},
 "iran-hormuz":{title:"Iran & Strait of Hormuz",domain:"energy",initial:"IR"},
 "russia-ukraine":{title:"Russia–Ukraine war",domain:"military",initial:"UA"},
 energy:{title:"Energy & infrastructure",domain:"energy",initial:"US"},
 cyber:{title:"Cyber monitor",domain:"cyber",source:{title:"CISA cybersecurity advisories",href:"https://www.cisa.gov/news-events/cybersecurity-advisories",note:"Official public alerts and advisories; not a worldwide incident or company count."}},
 stability:{title:"Civil stability",domain:"stability",source:{title:"ILOSTAT industrial relations",href:"https://ilostat.ilo.org/topics/industrial-relations/",note:"Public labour statistics. Not a real-time public protest tracker."}},
 economy:{title:"Economic indicators",domain:"economy",source:{title:"World Bank economic indicators",href:"https://data.worldbank.org/",note:"GDP, inflation, unemployment and population history are available on each full country dashboard."}}
};
export function generateStaticParams(){return Object.keys(topics).map(topic=>({topic}));}
export async function generateMetadata({params}:{params:Promise<{topic:string}>}):Promise<Metadata>{const t=topics[(await params).topic];return {title:t?.title??"Topic",description:t?t.title+" · public-source intelligence briefings, dated observations, and source-attributed developments.":undefined};}
export default async function Topic({params}:{params:Promise<{topic:string}>}){const slug=(await params).topic;const t=topics[slug];if(!t)notFound();const d=await briefingData(),scope=slug==="geopolitical"?"security":slug,items=scopeBrief(d.items,undefined,scope);const conflict=conflicts.find(c=>c.slug===slug);const advisory=conflict?<Suspense fallback={<section className="panel">Checking civil transport advisory references…</section>}><TransportAdvisories codes={conflict.countries} focusCode={conflict.code} scopeLabel={conflict.name}/></Suspense>:null;const brief=<><SituationSummary summary={topicSummary(scope,items,Date.parse(d.asOf))}/><Briefing items={items} place={t.title} asOf={d.asOf} available={d.available}/></>;if(slug==="russia-ukraine")return <><div className="hero-row"><div><h1>Russia–Ukraine war</h1><p className="subtitle">Conflict developments · humanitarian situation · economic effects</p></div><Link className="primary-link" href="/countries">Country directory <OIBGlobe/></Link></div>{brief}{advisory}<UkraineMonitor initialNews={d.news} initialUA={economicSnapshot("UA")} initialRU={economicSnapshot("RU")} intelUA={intelSnapshot("UA")} intelRU={intelSnapshot("RU")}/><LatestUpdates items={items}/></>;return <><div className="hero-row"><div><h1>{t.title}</h1><p className="subtitle">{slug==="geopolitical"?"Diplomacy, defence, international tensions and regional conflict watches.":"Source-reported statistics and public reference material."}</p></div><Link className="primary-link" href="/countries">Country directory <OIBGlobe/></Link></div>{brief}{advisory}{slug==="geopolitical"&&<div id="conflict-watches" className="security-watches"><WatchRiskOverview now={Date.parse(d.asOf)} group="conflicts"/></div>}{slug==="military"&&<Link className="primary-link" href="/naval">Surface combatants &amp; carrier register <OIBGlobe/></Link>}{t.source&&<div className="notice"><p><a className="text-link" href={t.source.href} target="_blank" rel="noreferrer">{t.source.title} <OIBGlobe/></a> · {t.source.note}</p></div>}{slug==="cyber"&&<><IncidentDesk domain="cyber" initialData={d.incidents}/><CyberPulse/></>}<NewsFeed scope={topicScopes[scope]} initialData={d.news}/><TopicIntel domain={t.domain} initial={t.initial} hormuzPage={slug==="iran-hormuz"} initialMetrics={intelSnapshot(t.initial??"AU")} hideIncidents={slug==="cyber"}/><LatestUpdates items={items}/></>;}
