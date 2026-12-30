import Link from "next/link";
import OIBGlobe from "./OIBGlobe";
import {watchRiskOverview} from "@/lib/watch-risk";
import {alertLevels} from "@/lib/alert-levels";
import {hormuzMarker,countryMarker} from "@/lib/location-markers";
export default function WatchRiskOverview({now,group,compact=false}:{now:number;group?:"conflicts"|"topics";compact?:boolean}){
 const rows=watchRiskOverview(now).filter(r=>!group||r.group===group);
 return <section className="panel watch-risk-panel" aria-labelledby="watch-risk-title">
 <div className="watch-risk-heading"><h2 id="watch-risk-title">{group==="conflicts"?"Conflict & crisis watches":"Global risk overview"}</h2>{compact?<span className="watch-risk-note">Provisional</span>:<Link className="text-link" href="/methodology#watch-risk">Methodology</Link>}</div>
 {!compact&&<p className="watch-risk-note">Provisional · GAL scale · assessed {new Date(now).toISOString().slice(0,10)} UTC</p>}
 {(["conflicts","topics"] as const).filter(g=>!group||g===group).map(group=><div className="watch-risk-group" key={group}><h3>{group==="conflicts"?"Conflicts & regional crises":"Global intelligence domains"}</h3><div className="watch-risk-grid">{rows.filter(r=>r.group===group).sort((a,b)=>(b.level??0)-(a.level??0)).map(r=>{
 const level=alertLevels.find(l=>l.level===r.level);
 return <Link key={r.id} href={r.href} className="watch-risk-row" style={{borderLeftColor:level?.color??"#75806f"}} aria-label={r.label+": "+(level?level.level+" "+level.label:"Unrated – insufficient evidence")}>
 <span className="watch-risk-label">{r.label}</span><span className="watch-risk-level" style={{color:level?.color??"#a2ab9e"}}>{level?<><b>{level.level}</b> {level.label}</>:<>— Unrated</>}</span>
 <OIBGlobe size={21} country={r.country} markers={r.id==="iran-hormuz"?[hormuzMarker]:r.id==="russia-ukraine"?[countryMarker("UA")!,countryMarker("RU")!]:undefined}/>
 </Link>})}</div></div>)}
 <details className="watch-risk-evidence"><summary>Rating evidence &amp; scale</summary>{compact&&<p>Assessed {new Date(now).toISOString().slice(0,10)} UTC · <Link href="/methodology#watch-risk">Methodology</Link></p>}<p>Each watch is assessed separately on the 1–5 GAL scale. No evidence is not Level 1. Ratings use recent reviewed reports and are not official alerts, predictions or new inputs to GAL.</p><div className="watch-risk-scale">{alertLevels.map(l=><span key={l.level} style={{color:l.color}}>{l.level} {l.label}</span>)}</div>
 <ul>{rows.map(r=><li key={r.id}><b>{r.label}:</b> {r.evidence?<>{r.evidence.reason} <a href={r.evidence.url} target="_blank" rel="noreferrer">{r.evidence.source}</a> · {r.evidence.date.slice(0,10)} · source weight ×{r.evidence.sourceWeight}</>:"Insufficient eligible reviewed evidence in the last 14 days."}</li>)}</ul></details>
 </section>;
}
