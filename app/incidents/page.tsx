import SituationSummary from "@/components/SituationSummary";
import {isPolicyHeadline} from "@/lib/news-relevance";
import {topicSummary} from "@/lib/situation-summary";
import Briefing from "@/components/Briefing";
import LatestUpdates from "@/components/LatestUpdates";
import {briefingData} from "@/lib/brief-service";
export const dynamic="force-dynamic";
import type {Metadata} from 'next';
import IncidentDesk from '@/components/IncidentDesk';
export const metadata:Metadata={title:'Global incident reports',description:'Worldwide public reports of cyber incidents, affected organisations, grocery and fuel shortages and civil disruption.'};
export default async function IncidentsPage(){const d=await briefingData();const items=d.items.filter(i=>["Cyber","Energy","Civil stability"].includes(i.topic)&&(i.reviewed||!isPolicyHeadline(i.title)));return <><div className="hero-row"><div><h1>Global incident reports</h1><p className="subtitle">Public-source cyber consequences, company incidents, shortages and civil disruption.</p></div></div><SituationSummary summary={topicSummary("incidents",items,Date.parse(d.asOf))}/><Briefing items={items} asOf={d.asOf} place="Global incidents" available={d.available}/><IncidentDesk initialData={d.incidents}/><LatestUpdates items={items}/></>;}
