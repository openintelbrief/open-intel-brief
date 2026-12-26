import type {Metadata} from "next";
import SocialFeed from "@/components/SocialFeed";
export const metadata:Metadata={title:"Unverified social signals"};
export default function SignalsPage(){
 return <><div className="hero-row"><div><h1>Signals desk</h1><p className="subtitle">Rapid public reporting and source discovery.</p></div></div><SocialFeed/><section className="panel verification-panel"><div className="panel-head"><h2>Verification standard</h2></div><div className="verification-grid"><div><b>Unverified</b><p>Single-source or social-media claims. Treat as leads, not established facts.</p></div><div><b>Corroborated</b><p>Multiple independent primary sources support the same claim.</p></div><div><b>Source-reported</b><p>Attributed published data or official statements, with their observation date and limitations.</p></div></div><p className="source-note">The signals desk does not automatically promote reports between these categories.</p></section></>;
}
