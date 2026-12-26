import type {Metadata} from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { byCode,countries } from "@/lib/countries";
import EconomicDashboard from "@/components/EconomicDashboard";
export function generateStaticParams(){return countries.map(c=>({code:c.code.toLowerCase()}));}
export async function generateMetadata({params}:{params:Promise<{code:string}>}):Promise<Metadata>{const c=byCode((await params).code);return {title:c?c.name+" intelligence dashboard":"Country not found"};}
const pending=[["Energy security","Strategic fuel reserves","Fuel station outages","Retail fuel prices"],["Cybersecurity","Reported incidents","Affected companies","Historical incident counts"],["Civil stability","Protests & strikes","Crime indicators","Grocery shortages"],["Military & conflict","Publicly reported regional developments","Historical conflict events","Defence expenditure"],["Monetary policy","Central bank policy rate","Rate decisions","Historical cash rate"]];
export default async function CountryPage({params}:{params:Promise<{code:string}>}) {
 const c=byCode((await params).code);if(!c)notFound();
 return <><Link href="/countries" className="text-link">← Country directory</Link><div className="hero-row country-hero"><div><h1>{c.name}</h1><p className="subtitle">{c.region} · ISO country code {c.code}</p></div><span className="country-code large-code">{c.code}</span></div><EconomicDashboard code={c.code}/><section className="pending-section"><div className="section-heading"><div><h2>Other intelligence domains</h2><p className="subtitle">Data sources not yet connected. A dash means unavailable, never zero.</p></div></div><div className="pending-grid">{pending.map(([title,...metrics])=><article className="panel" key={title}><div className="panel-head"><h2>{title}</h2><span className="status status-normal">Not connected</span></div>{metrics.map(m=><div className="pending-row" key={m}><span>{m}</span><strong>—</strong></div>)}</article>)}</div></section></>;
}
