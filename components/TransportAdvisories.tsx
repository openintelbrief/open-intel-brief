import AdvisoryMap from "@/components/AdvisoryMap";
import {advisoryRelation} from "@/lib/advisory-geography";
import Link from "next/link";
import {advisorySources,officialNoticeLinks,dateState} from "@/lib/transport-advisories";
import {transportAdvisories} from "@/lib/transport-advisory-service";
export default async function TransportAdvisories({compact=false,code,codes,focusCode,scopeLabel}:{compact?:boolean;code?:string;codes?:readonly string[];focusCode?:string;scopeLabel?:string}){
 const data=await transportAdvisories(),today=new Date().toISOString().slice(0,10);
 const connected=data.sources.filter(s=>s.ok).length;
 const scoped=!!code||!!codes?.length;
 const current=data.items.filter(i=>dateState(i,today)==="listed");
 if(code&&!current.some(i=>advisoryRelation(i,code))&&!["CU","IL","IR","UA","RU","SD","ET","YE","MM","CD","PS","AF","HT"].includes(code))return null;
 const status=(source:keyof typeof advisorySources)=>data.sources.find(s=>s.source===source)?.ok;
 return <section className="panel" aria-label="Civil air and maritime advisories">
 <div className="panel-head"><h2>{compact?"Air & maritime advisories":"Regional civil transport advisories"}</h2>{compact?<Link className="text-link" href="/advisories">View notices →</Link>:<span className="status status-watch">{connected}/2 sources responding</span>}</div>
 {scopeLabel&&<p className="source-note">{scopeLabel} · aviation and seafarer advisory references</p>}
 <p className="source-note">Official references only · not for flight planning or navigation.</p>
 {compact?<div className="quick-links">{(Object.keys(advisorySources) as (keyof typeof advisorySources)[]).map(key=><Link href="/advisories" key={key}>{advisorySources[key].kind} · {current.filter(i=>i.source===key).length} {status(key)?"listed":"retained"}</Link>)}</div>:<>
 <AdvisoryMap data={data} code={code} codes={codes} focusCode={focusCode} scopeLabel={scopeLabel}/>{!scoped&&data.sources.map(s=><details key={s.source} open={true} className="brief-card"><summary className="brief-headline"><strong>{advisorySources[s.source].name}</strong><small>{s.ok?"Source responding":"Unavailable · dated reference"}</small></summary><div className="brief-expanded">
 <p className="source-note">{s.ok?"Provider-listed items; dates shown at day precision.":"Source unavailable. Retained reference observed "+data.snapshotDate+"; present validity not confirmed."}</p>
 {data.items.filter(i=>i.source===s.source).sort((a,b)=>(b.revised??b.issued).localeCompare(a.revised??a.issued)).map(i=><div className="region-row" key={i.id}><div className="region-info"><b>{i.region}</b><small>{i.id} · {i.revised?"Revised "+i.revised:"Effective "+i.issued} · Listed expiry {i.until} UTC date</small></div><span className="tiny-tag">{dateState(i,today)==="expired"?"Past listed expiry":dateState(i,today)==="pending"?"Future date":s.ok?"Provider-listed":"Unverified status"}</span></div>)}
 <p><a className="text-link" href={advisorySources[s.source].url} target="_blank" rel="noreferrer">Check original official listing</a></p></div></details>)}
 <h3>Official NOTAM and Notices to Mariners portals</h3><div className="quick-links">{officialNoticeLinks.map(l=><a href={l.url} key={l.url} target="_blank" rel="noreferrer">{l.name}</a>)}</div>
 </>}
 <p className="source-note disclosure-status">Checked {data.checkedAt.slice(0,16).replace("T"," ")} UTC · {connected}/2 sources responding. Missing coverage is not an all-clear.</p>
 <details className="disclosure-note"><summary>Coverage, refresh &amp; limitations</summary><p className="source-note">Conflict-related civil aviation and shipping advisories. Official source references, not OIB-issued NOTAMs or navigational instructions.</p><p className="source-note">The automatic lists cover EASA conflict-zone bulletins and US maritime security advisories, not the complete worldwide NOTAM or NAVAREA/Notices to Mariners systems. Check the responsible aviation or hydrographic authority for current applicability and legal requirements.</p>
 <p className="source-note">Scheduled 15-minute refresh. Missing coverage is not an all-clear. Not for flight planning or navigation.</p></details></section>;
}
