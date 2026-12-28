import {editorialBriefs,fromReports,type BriefItem} from "./brief.ts";
import {isRoutineNonIntelNews,newsMatchesScope} from "./news-relevance.ts";
import {headlineCountryCodes,type NewsItem} from "./feed-parsers.ts";
import {reviewedIncidents} from "./incident-snapshots.ts";
export type WireStatus="Verified"|"Source-reported"|"Verification Pending";
export type WireItem={id:string;headline:string;title:string;summary:string;why:string;watch:string;status:WireStatus;conflictRelated:boolean;confidence:string;source:string;url:string;date:string;dateType?:BriefItem["dateType"]};
export const MAX_WIRE_ITEMS=50;
const pending=/\bverification pending\b/i;
const firstSentence=(s:string)=>Array.from(new Intl.Segmenter("en-AU",{granularity:"sentence"}).segment(s.trim()))[0]?.segment.trim()??"";
export function wireStatus(i:Pick<BriefItem,"title"|"confidence"|"evidenceConfidence">):WireStatus{
 const status=i.title+" "+i.confidence;
 if(pending.test(status)||/\bunverified claim\b|\bunder investigation\b|\bnot independently (?:verified|corroborated)\b/i.test(status)||!i.evidenceConfidence||i.evidenceConfidence==="low")return "Verification Pending";
 // High confidence in an attributed statement does not establish independent verification of its underlying claims.
 if(i.evidenceConfidence==="high"&&!/\b(?:not verified|unverified)\b|\bnot independently\b/i.test(i.confidence)&&/\bindependently (?:verified|corroborated)\b|\bcorroborated by\b/i.test(i.confidence))return "Verified";
 return "Source-reported";
}
// Highlight strategic conflict reporting, not cyber attacks or generic diplomatic announcements.
export function isConflictRelated(i:Pick<BriefItem,"title"|"summary"|"topic">):boolean{
 const text=i.title+" "+i.summary;
 if(i.topic==="Cyber")return false;
 if(i.topic==="Military"&&/\bexplosions?\b/i.test(text))return true;
 return /\b(?:conflict-related development|armed conflict|armed clashes?|armed hostilities|border clashes?|border fighting|border tensions|ceasefire|air strikes?|airstrikes?|military intervention|military action|military strikes?|military involvement|military escalation|military operations?|naval confrontation|hostilities|fighting|shelling|missile strikes?|drone strikes?|bombardment|invasion|warfare|war|combat|cross-border attacks?|cross-border strikes?)\b/i.test(text);
}
export function selectIntelWire(items:BriefItem[],now:number,incidentIds:ReadonlySet<string>=new Set()):WireItem[]{
 const seen=new Set<string>();const out:WireItem[]=[];
 const fresh=items.filter(i=>i.reviewed&&!isRoutineNonIntelNews(i)&&/^https?:\/\//i.test(i.url)&&i.title.trim()&&i.summary.trim()&&Date.parse(i.date)<=now&&Date.parse(i.date)>=now-7*86400000&&!/^(?:withdrawn|discredited|retracted)\b/i.test(i.title.trim())).sort((a,b)=>Date.parse(b.date)-Date.parse(a.date)||a.id.localeCompare(b.id));
 for(const i of fresh){
  const key=i.developmentKey??i.id;if(seen.has(key)||seen.has(i.url))continue;
  const title=i.title.replace(/^\[?Verification Pending\]?\s*[:—–-]?\s*/i,"").trim();
  const headline=firstSentence(incidentIds.has(i.id)?title+" — "+i.summary:title);
  if(!headline)continue;
  seen.add(key);seen.add(i.url);
  out.push({id:i.id,headline,title:i.title,summary:i.summary,why:i.why,watch:i.watch,status:wireStatus(i),conflictRelated:isConflictRelated(i),confidence:i.confidence,source:i.source,url:i.url,date:i.date,dateType:i.dateType});
  if(out.length>=MAX_WIRE_ITEMS)break;
 }
 return out;
}
// Only recent, directly published, strategically relevant publisher signals may be displayed automatically.
// They are not editorial reviews and never enter the Key Global Developments selection.
export function publisherWireItems(items:NewsItem[],now:number):WireItem[]{
 const material=/\b(?:conflict-related development|regional security and diplomatic report|explosions?|ceasefire|armed conflict|armed clashes?|border tensions|diplomatic tensions|diplomatic crisis|ambassador|sanctions?|peace talks|mediation|military intervention|military action|security crisis|election results?|presidential election|coup|emergency declaration|evacuations?|humanitarian crisis|data breach(?:es)?|cyber[- ]?attack\w*|ransomware|essential service disruption|major outage)\b/i;
 return items.filter(i=>i.dateType==="published"&&(i.sourceType==="media"||i.sourceType==="official")&&/^https:\/\//i.test(i.url)&&!/(?:\/liveblog\/|\/live\/|\/live-updates\/)/i.test(i.url)&&i.title.trim()&&!isRoutineNonIntelNews(i)&&Date.parse(i.published)<=now&&Date.parse(i.published)>=now-6*3600000&&material.test(i.title)&&(i.strategic||newsMatchesScope(i,"security")||newsMatchesScope(i,"cyber")||i.category==="Civil stability")).map(i=>({
  id:"publisher:"+i.id,headline:firstSentence(i.title),title:i.title,summary:"The named publisher reports this development. OIB has not yet independently checked the underlying claim.",why:"Early-warning reporting; not an intelligence assessment or alert-level change.",watch:"Corroboration from independent reporting and relevant official statements.",status:"Verification Pending",conflictRelated:isConflictRelated({title:i.title,summary:"",topic:i.category})||!!i.strategic&&i.category==="Military",confidence:"Verification Pending · directly published source; not yet independently reviewed",source:i.source,url:i.url,date:i.published,dateType:"published"
 }));
}
export function publishedIntelWire(now=Date.now(),publisherLeads:NewsItem[]=[]):WireItem[]{
 const incidents=fromReports(reviewedIncidents);
 const curated=selectIntelWire([...editorialBriefs,...incidents],now,new Set(incidents.map(i=>i.id)));
 const key=(s:string)=>s.toLowerCase().replace(/^verification pending\s*[:—–-]?\s*/i,"").replace(/[^\p{L}\p{N}]/gu,"");
 // Prefer reviewed entries for the identical URL/headline even if an automatic feed later republishes it.
 const seenUrls=new Set(curated.map(i=>i.url)),seenTitles=new Set(curated.map(i=>key(i.title)));
 // Group only a few unambiguous recurring same-event headline variants; keep unrelated events separate.
 const eventKey=(s:string)=>{const t=s.toLowerCase(),countries=headlineCountryCodes(s).sort().join("|");if(countries&&/\bpresidential election\b/.test(t))return "presidential-election:"+countries;if(countries&&/\b(?:lawmakers?|congress(?:ional)?|parliament(?:ary)?)\b/.test(t)&&/\bmilitary (?:action|intervention)\b/.test(t)&&/\b(?:warn|oppose|opposition|reject|against)\w*\b/.test(t))return "legislative-intervention-opposition:"+countries;const m=s.match(/^(?:Regional security and diplomatic report|Conflict-related development) · (.+)$/i);return m?m[0].split(" · ")[0].toLowerCase()+":"+m[1].split(" / ").map(x=>x.trim()).sort().join("|").toLowerCase():null;};
 const seenEvents=new Set(curated.map(i=>eventKey(i.title)).filter(Boolean));
 const leads=publisherWireItems(publisherLeads,now).sort((a,b)=>Date.parse(b.date)-Date.parse(a.date)).filter(i=>{const label=key(i.title),event=eventKey(i.title);if(seenUrls.has(i.url)||seenTitles.has(label)||event&&seenEvents.has(event))return false;seenUrls.add(i.url);seenTitles.add(label);if(event)seenEvents.add(event);return true;});
 return [...curated,...leads].sort((a,b)=>Date.parse(b.date)-Date.parse(a.date)||a.id.localeCompare(b.id)).slice(0,MAX_WIRE_ITEMS);
}
