import type {Metadata} from "next";
import {notFound} from "next/navigation";
import SocialFeed from "@/components/SocialFeed";
export const metadata:Metadata={title:"Unverified social signals"};
export const dynamic="force-dynamic";
export default function SignalsPage(){
 if(process.env.X_FEED_ENABLED!=="true"||!process.env.X_BEARER_TOKEN||!process.env.X_FEED_ACCOUNTS)notFound();
 return <><div className="hero-row"><div><h1>Signals desk</h1><p className="subtitle">Rapid public reporting can highlight emerging developments before they are verified. Social-media claims are leads for investigation, not established events.</p></div></div><SocialFeed/><section className="panel verification-panel"><div className="panel-head"><h2>Verification standard</h2></div><div className="verification-grid"><div><b>Unverified</b><p>Single-source or social-media claims. Treat as leads, not established facts.</p></div><div><b>Corroborated</b><p>Multiple independent primary sources support the same claim.</p></div><div><b>Source-reported</b><p>Attributed published data or official statements, with their observation date and limitations.</p></div></div><p className="source-note">The signals desk does not automatically promote reports between these categories.</p></section></>;
}
