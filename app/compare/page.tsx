import type {Metadata} from "next";
import CountryCompare from "@/components/CountryCompare";
import AdSlot from "@/components/AdSlot";
import {comparisonData} from "@/lib/comparison";
export const metadata:Metadata={title:"Compare countries",description:"Compare countries using World Bank measures of internet access, electricity, unemployment, food insecurity and defence expenditure."};
export default function Compare(){return <><div className="hero-row"><div><h1>Compare countries</h1><p className="subtitle">Compare published annual measures of economic and social conditions across countries. Different observation years and missing data limit direct comparisons.</p></div></div><CountryCompare data={comparisonData()}/><AdSlot slot={process.env.NEXT_PUBLIC_AD_SLOT_COMPARE}/></>;}
