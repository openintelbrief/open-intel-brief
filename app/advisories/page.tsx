import TransportAdvisories from "@/components/TransportAdvisories";
import Link from "next/link";
export const dynamic="force-dynamic";
export const metadata={title:"Civil air & maritime advisories",description:"Conflict-related public civil aviation and maritime security advisory directory with official NOTAM and Notices to Mariners sources."};
export default function AdvisoryPage(){return <><div className="hero-row"><div><h1>Air & maritime advisories</h1><p className="subtitle">Regional civilian transport safety and source notices.</p></div><Link className="primary-link" href="/">Global overview</Link></div><TransportAdvisories/></>;}
