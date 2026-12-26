import type {Metadata} from "next";
import CountryCompare from "@/components/CountryCompare";
import AdSlot from "@/components/AdSlot";
import {comparisonData,riskComparisonData} from "@/lib/comparison";
export const metadata:Metadata={title:"Compare countries",description:"Compare the six OIB GAL/NAL risk domains and published economic and social indicators."};
export const dynamic="force-dynamic";
export default function Compare(){return <><div className="hero-row"><div><h1>Compare countries</h1><p className="subtitle">Compare the six OIB national alert domains, or switch to published economic and social indicators. Historical baselines and current reviewed evidence are labelled separately.</p></div></div><CountryCompare data={comparisonData()} risk={riskComparisonData()}/><AdSlot slot={process.env.NEXT_PUBLIC_AD_SLOT_COMPARE}/></>;}
