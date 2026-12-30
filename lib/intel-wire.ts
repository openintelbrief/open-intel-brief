import {editorialBriefs,fromReports,publisherArticleKey,type BriefItem} from "./brief.ts";
import {isRoutineNonIntelNews} from "./news-relevance.ts";
import {headlineCountryCodes,type NewsItem} from "./feed-parsers.ts";
import {isAcuteWireEvent,isGenericWireHeadline,isMaterialWireEvent,isRawWireLead,isWireNonEvent} from "./wire-eligibility.ts";
import {reviewedIncidents} from "./incident-snapshots.ts";
export type WireStatus="Verified"|"Source-reported"|"Verification Pending";
export type WireItem={id:string;headline:string;title:string;summary:string;why:string;watch:string;status:WireStatus;conflictRelated:boolean;confidence:string;source:string;url:string;date:string;incidentDate?:string;dateType?:BriefItem["dateType"];countries?:string[]};
export const MAX_WIRE_ITEMS=50;
// Fallback window only: newest fifty distinct actual publication dates win.
const RAW_WIRE_WINDOW=7*86400000;
const pending=/\bverification pending\b/i;
// Preserve periods inside common initialisms, honorifics and regional abbreviations
// when shortening a reviewed headline. The original string is sliced unchanged.
const firstSentence=(s:string)=>{
 const title=s.trim();
 const masked=title.replace(/\b(?:[A-Za-z]\.){2,}|\b(?:N|S|E|W)\.(?=\s+[A-Z])|\b(?:Mr|Mrs|Ms|Dr|Prof|Gen|Lt|Col|Sen|Rep|St)\.(?=\s+[A-Z])/g,m=>m.replace(/\./g,"\uE000"));
 const first=new Intl.Segmenter("en-AU",{granularity:"sentence"}).segment(masked)[Symbol.iterator]().next().value;
 return first?title.slice(0,first.segment.length).trim():"";
};
export function wireStatus(i:Pick<BriefItem,"title"|"confidence"|"evidenceConfidence">):WireStatus{
 const status=i.title+" "+i.confidence;
 if(pending.test(status)||/\bunverified claim\b|\bunder investigation\b|\bnot independently (?:verified|corroborated)\b/i.test(status)||!i.evidenceConfidence||i.evidenceConfidence==="low")return "Verification Pending";
 if(i.evidenceConfidence==="confirmed")return "Verified";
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
// Reviewed significant events can remain visible longer than unreviewed publisher leads.
// Explicit editorial Live Wire leads share the rolling source window independent of significance.
// This does not promote routine or unverified items into Key Global Developments.
function reviewedWireEligible(i:BriefItem,now:number,incidentIds:ReadonlySet<string>):boolean{
 const age=now-Date.parse(i.date);
 if(!Number.isFinite(age)||age<0||isWireNonEvent({title:i.title,url:i.url})||!i.reviewed)return false;
 if(i.liveWire===true&&!incidentIds.has(i.id)&&age<=RAW_WIRE_WINDOW)return true;
 if(i.significance==="critical"||i.significance==="high")return age<=48*3600000&&(i.evidenceConfidence==="confirmed"||i.evidenceConfidence==="high"||i.evidenceConfidence==="moderate");
 if(i.significance==="moderate")return age<=24*3600000&&(i.evidenceConfidence==="confirmed"||i.evidenceConfidence==="high"||i.evidenceConfidence==="moderate");
 return !incidentIds.has(i.id)&&age<=6*3600000&&wireStatus(i)==="Verification Pending"&&isAcuteWireEvent(i.title)&&isMaterialWireEvent({title:i.title,url:i.url});
}
export function selectIntelWire(items:BriefItem[],now:number,incidentIds:ReadonlySet<string>=new Set()):WireItem[]{
 const seen=new Set<string>();const out:WireItem[]=[];
 const fresh=items.filter(i=>reviewedWireEligible(i,now,incidentIds)&&!isRoutineNonIntelNews(i)&&/^https?:\/\//i.test(i.url)&&i.title.trim()&&!isGenericWireHeadline(i.title)&&i.summary.trim()&&!/^(?:withdrawn|discredited|retracted)\b/i.test(i.title.trim())).sort((a,b)=>Date.parse(b.date)-Date.parse(a.date)||a.id.localeCompare(b.id));
 for(const i of fresh){
  // Numbered notices are individual reports even when they share an assessment topic.
  const notice=i.source.match(/\bUKMTO\s+warning\s+(\d{1,4}-\d{2})\b/i)?.[1];
  const key=notice?"authority:ukmto:warning:"+notice:(i.developmentKey??i.id);
  if(seen.has(key)||seen.has(i.url))continue;
  const title=i.title.replace(/^\[?Verification Pending\]?\s*[:—–-]?\s*/i,"").trim();
  const headline=firstSentence(incidentIds.has(i.id)?title+" — "+i.summary:title);
  if(!headline)continue;
  seen.add(key);seen.add(i.url);
  out.push({id:i.id,headline,title:i.title,summary:i.summary,why:i.why,watch:i.watch,status:wireStatus(i),conflictRelated:isConflictRelated(i),confidence:i.confidence,source:i.source,url:i.url,date:i.date,incidentDate:i.incidentDate,dateType:i.dateType,countries:i.countries.length?i.countries:headlineCountryCodes(i.title)});
  if(out.length>=MAX_WIRE_ITEMS)break;
 }
 return out;
}
// Only recent, directly published, strategically relevant publisher signals may be displayed automatically.
// They are not editorial reviews and never enter the Key Global Developments selection.
// A later copy of the same publisher article in the current batch must not reset its age.
export function originalPublisherPublications(items:NewsItem[]):NewsItem[]{
 const earliest=new Map<string,NewsItem>();
 for(const item of items){
  const key=publisherArticleKey(item.url),previous=earliest.get(key);
  if(!previous||Date.parse(item.published)<Date.parse(previous.published))earliest.set(key,item);
 }
 return [...earliest.values()];
}
export function publisherWireItems(items:NewsItem[],now:number):WireItem[]{
 return originalPublisherPublications(items.filter(i=>i.dateType==="published")).filter(i=>(i.sourceType==="media"||i.sourceType==="official")&&/^https:\/\//i.test(i.url)&&i.title.trim()&&!isGenericWireHeadline(i.title)&&!isRoutineNonIntelNews(i)&&!isWireNonEvent(i)&&Date.parse(i.published)<=now&&Date.parse(i.published)>=now-RAW_WIRE_WINDOW&&(i.wireEligible===true||i.wireEligible===undefined&&isRawWireLead(i))).map(i=>({
  id:"publisher:"+i.id,headline:i.title.trim(),title:i.title,summary:"Publisher reports: "+i.title.trim().replace(/[.!?]$/,"")+". Independent review is pending.",why:/\b[Ll]awmakers?\b.{0,50}\b(?:condemn|criticise) military action\b/i.test(i.title)?"Legislative opposition may shape political support for further military action; it does not establish a new incident.":"Early-warning reporting; not an intelligence assessment or alert-level change.",watch:/\b[Ll]awmakers?\b.{0,50}\b(?:condemn|criticise) military action\b/i.test(i.title)?"Public legislative deliberations and official responses.":"Corroboration from independent reporting and relevant official statements.",status:"Verification Pending",conflictRelated:isConflictRelated({title:i.title,summary:"",topic:i.category})||!!i.strategic&&i.category==="Military",confidence:"Verification Pending · directly published source; not yet independently reviewed",source:i.source,url:i.url,date:i.published,dateType:"published",countries:i.countries?.length?i.countries:headlineCountryCodes(i.title)
 }));
}
export function publishedIntelWire(now=Date.now(),publisherLeads:NewsItem[]=[]):WireItem[]{
 const incidents=fromReports(reviewedIncidents);
 const curated=selectIntelWire([...editorialBriefs,...incidents],now,new Set(incidents.map(i=>i.id)));
 const key=(s:string)=>s.toLowerCase().replace(/^verification pending\s*[:—–-]?\s*/i,"").replace(/^(?:\((?:urgent|breaking|lead(?:\s*\d+)?|update(?:\s*\d+)?)\)|\[(?:urgent|breaking|lead(?:\s*\d+)?|update(?:\s*\d+)?)\])\s*/i,"").replace(/[^\p{L}\p{N}]/gu,"");
 // Prefer reviewed entries for the identical URL/headline even if an automatic feed later republishes it.
 const seenUrls=new Set(curated.map(i=>publisherArticleKey(i.url))),seenTitles=new Set(curated.map(i=>key(i.title)));
 // Group only a few unambiguous recurring same-event headline variants; keep unrelated events separate.
 const eventKey=(s:string)=>{const t=s.toLowerCase(),countries=headlineCountryCodes(s).sort().join("|");if(countries&&/\bpresidential election\b/.test(t))return "presidential-election:"+countries;if(countries&&/\b(?:lawmakers?|congress(?:ional)?|parliament(?:ary)?)\b/.test(t)&&/\bmilitary (?:action|intervention)\b/.test(t)&&/\b(?:warn|oppose|opposition|reject|against)\w*\b/.test(t))return "legislative-intervention-opposition:"+countries;const m=s.match(/^(?:Regional security and diplomatic report|Conflict-related development) · (.+)$/i);return m?m[0].split(" · ")[0].toLowerCase()+":"+m[1].split(" / ").map(x=>x.trim()).sort().join("|").toLowerCase():null;};
 const seenEvents=new Set(curated.map(i=>eventKey(i.title)).filter(Boolean));
 const visibleReviewedIds=new Set(curated.filter(i=>i.status!=="Verification Pending").map(i=>i.id));
 const supersededUrls=new Set(editorialBriefs.filter(i=>visibleReviewedIds.has(i.id)).flatMap(i=>i.supersedesPublisherUrls??[]).map(publisherArticleKey));
 const leads=publisherWireItems(publisherLeads,now).sort((a,b)=>Date.parse(b.date)-Date.parse(a.date)).filter(i=>{const label=key(i.title),event=eventKey(i.title),url=publisherArticleKey(i.url);if(supersededUrls.has(url)||seenUrls.has(url)||seenTitles.has(label)||event&&seenEvents.has(event))return false;seenUrls.add(url);seenTitles.add(label);if(event)seenEvents.add(event);return true;});
 return [...curated,...leads].sort((a,b)=>Date.parse(b.date)-Date.parse(a.date)||a.id.localeCompare(b.id)).slice(0,MAX_WIRE_ITEMS);
}
