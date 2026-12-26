import NavalHistoryMap from "@/components/NavalHistoryMap";
import type {Metadata} from "next";
import NavalRegister from "@/components/NavalRegister";
import {navalRegister,historicalEngagements} from "@/lib/naval-register";
import SituationSummary from "@/components/SituationSummary";
import Link from "next/link";
export const metadata:Metadata={title:"Surface combatant & carrier register",description:"Source-attributed global naval vessel register, aircraft carrier classes and completed historical diplomatic maritime engagements."};
export default function NavalPage(){return <><div className="hero-row"><div><h1>Surface combatants</h1><p className="subtitle">Aircraft carriers · major surface vessels · international engagements</p></div><Link className="primary-link" href="/topics/military">Military monitor</Link></div><SituationSummary summary={{text:"Major navies maintain aircraft carriers and surface fleets to support maritime policy and international partnerships. This register documents publicly reported fleet identities and completed historical engagements; it does not establish current vessel positions or operational readiness.",source:"OIB methodology",url:"/methodology#naval-register",basis:"Coverage note"}}/><NavalHistoryMap engagements={historicalEngagements()}/><NavalRegister vessels={navalRegister} engagements={historicalEngagements()}/></>;}
