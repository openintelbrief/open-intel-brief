import Link from "next/link";
import {notFound} from "next/navigation";
const topics:Record<string,{title:string;items:string[]}>={
 geopolitical:{title:"Geopolitical monitor",items:["Global developments","Conflict timelines","Regional analysis"]},
 military:{title:"Military monitor",items:["Publicly announced deployments","Historical force inventories","Conflict reporting"]},
 "iran-hormuz":{title:"Iran & Strait of Hormuz",items:["Historical maritime trade throughput","Oil and LNG market trends","Alternative export routes — published historical capacity","Economic impacts"]},
 energy:{title:"Energy & infrastructure",items:["Strategic fuel reserves","Fuel availability","Energy prices","Supply disruptions"]},
 cyber:{title:"Cyber monitor",items:["Reported cyber incidents","Affected organisations","Historical trends"]},
 stability:{title:"Civil stability",items:["Public protests and strikes","Crime statistics","Grocery supply disruptions"]},
 economy:{title:"Economic indicators",items:["GDP","Inflation","Unemployment","Population","Central bank policy rates"]}
};
export function generateStaticParams(){return Object.keys(topics).map(topic=>({topic}));}
export default async function Topic({params}:{params:Promise<{topic:string}>}){const t=topics[(await params).topic];if(!t)notFound();return <><div className="hero-row"><div><h1>{t.title}</h1><p className="subtitle">Monitoring scope and data availability</p></div></div><div className="notice"><p>{t.title==="Economic indicators"?"Country-level annual indicators are accessible in the country directory. Additional feeds are not yet connected.":"Data sources are not yet connected. This section is a planned monitoring module, not a current assessment."}</p></div><div className="panel">{t.items.map(i=><div className="pending-row" key={i}><span>{i}</span><span className="status status-normal">{t.title==="Economic indicators"&&i!=="Central bank policy rates"?"See country profiles":"Not connected"}</span></div>)}</div><p><Link className="primary-link" href="/countries">Browse country profiles →</Link></p></>;}
