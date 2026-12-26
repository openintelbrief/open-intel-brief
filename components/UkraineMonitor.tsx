import OIBGlobe from "@/components/OIBGlobe";
import Link from "next/link";
import NewsFeed from "./NewsFeed";
import CountryIntelDashboard from "./CountryIntelDashboard";
import EconomicDashboard from "./EconomicDashboard";
const references=[
 {title:"UNHCR · Ukraine refugee situation",url:"https://data.unhcr.org/en/situations/ukraine",note:"Regional refugee and humanitarian data"},
 {title:"UN Human Rights · Ukraine",url:"https://ukraine.ohchr.org/en",note:"Human rights monitoring and publications"},
 {title:"IAEA · Ukraine",url:"https://www.iaea.org/newscenter/focus/ukraine",note:"Public nuclear safety updates"},
 {title:"UN News · Europe",url:"https://news.un.org/en/news/region/europe",note:"Diplomacy, humanitarian action and international developments"},
 {title:"SIPRI · military expenditure",url:"https://www.sipri.org/databases/milex",note:"Historical aggregate defence spending"},
];
import type {NewsPayload} from "@/lib/news-service";
import type {EconomicResponse} from "@/lib/indicators";
import type {IntelMetric} from "@/lib/intel";
export default function UkraineMonitor({initialNews,initialUA,initialRU,intelUA,intelRU}:{initialNews?:NewsPayload;initialUA?:EconomicResponse;initialRU?:EconomicResponse;intelUA?:IntelMetric[];intelRU?:IntelMetric[]}){return <><div className="notice"><p>Public-source strategic reporting. This monitor does not provide real-time combat locations, targeting information or casualty estimates. Published refugee statistics cover country of origin across causes, not all wartime displacement.</p></div><div className="dashboard-grid"><section className="panel"><div className="panel-head"><h2>Country dossiers</h2></div><div className="quick-links"><Link href="/countries/ua">Ukraine <OIBGlobe country="UA"/></Link><Link href="/countries/ru">Russia <OIBGlobe country="RU"/></Link></div><p className="subtitle">Historical national economic and defence indicators, with source dates.</p></section><section className="panel"><div className="panel-head"><h2>Primary sources</h2></div>{references.map(r=><a key={r.url} className="watch-row" href={r.url} target="_blank" rel="noreferrer"><div className="watch-info"><b>{r.title} <OIBGlobe country={r.title.includes("Ukraine")?"UA":undefined} region={r.title.includes("Europe")?"Europe":undefined}/></b><small>{r.note}</small></div></a>)}</section></div><NewsFeed scope="ukraine" initialData={initialNews}/><div className="war-country"><div className="hero-row"><h2>Ukraine · strategic indicators</h2><Link className="text-link" href="/countries/ua">Full profile <OIBGlobe country="UA"/></Link></div><CountryIntelDashboard code="UA" domain="military" initialMetrics={intelUA}/><EconomicDashboard code="UA" initialData={initialUA}/></div><div className="war-country"><div className="hero-row"><h2>Russia · strategic indicators</h2><Link className="text-link" href="/countries/ru">Full profile <OIBGlobe country="RU"/></Link></div><CountryIntelDashboard code="RU" domain="military" initialMetrics={intelRU}/><EconomicDashboard code="RU" initialData={initialRU}/></div></>;}
