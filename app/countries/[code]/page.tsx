import type {Metadata} from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { byCode,countries } from "@/lib/countries";
import CountryIntelDashboard from "@/components/CountryIntelDashboard";
import NewsFeed from "@/components/NewsFeed";
import EconomicDashboard from "@/components/EconomicDashboard";
export function generateStaticParams(){return countries.map(c=>({code:c.code.toLowerCase()}));}
export async function generateMetadata({params}:{params:Promise<{code:string}>}):Promise<Metadata>{const c=byCode((await params).code);return {title:c?c.name+" intelligence dashboard":"Country not found"};}
export default async function CountryPage({params}:{params:Promise<{code:string}>}) {
 const c=byCode((await params).code);if(!c)notFound();
 return <><Link href="/countries" className="text-link">← Country directory</Link><div className="hero-row country-hero"><div><h1>{c.name}</h1><p className="subtitle">{c.region} · ISO country code {c.code}</p></div><span className="country-code large-code">{c.code}</span></div><EconomicDashboard code={c.code}/><CountryIntelDashboard code={c.code}/><div className="country-news"><NewsFeed country={c.code} compact/></div></>;
}
