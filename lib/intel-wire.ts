import {editorialBriefs,fromReports,type BriefItem} from "./brief.ts";
import {isRoutineNonIntelNews} from "./news-relevance.ts";
import {reviewedIncidents} from "./incident-snapshots.ts";
export type WireStatus="Verified"|"Source-reported"|"Verification Pending";
export type WireItem={id:string;headline:string;title:string;summary:string;why:string;watch:string;status:WireStatus;conflictRelated:boolean;confidence:string;source:string;url:string;date:string;dateType?:BriefItem["dateType"]};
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
 return /\b(?:armed conflict|armed clashes?|armed hostilities|border clashes?|border fighting|border tensions|ceasefire|air strikes?|airstrikes?|military intervention|military action|military strikes?|military involvement|military escalation|military operations?|naval confrontation|hostilities|fighting|shelling|missile strikes?|drone strikes?|bombardment|invasion|warfare|war|combat|cross-border attacks?|cross-border strikes?)\b/i.test(text);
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
  if(out.length===10)break;
 }
 return out;
}
// Only reviewed editorial entries and reviewed incident snapshots; raw indexed headlines are not promoted.
export function publishedIntelWire(now=Date.now()):WireItem[]{
 const incidents=fromReports(reviewedIncidents);
 return selectIntelWire([...editorialBriefs,...incidents],now,new Set(incidents.map(i=>i.id)));
}
