import {editorialBriefs,fromReports,type BriefItem} from "./brief.ts";
import {isRoutineNonIntelNews} from "./news-relevance.ts";
import {headlineCountryCodes,type NewsItem} from "./feed-parsers.ts";
import {isAcuteWireEvent,isGenericWireHeadline,isMaterialWireEvent,isWireNonEvent} from "./wire-eligibility.ts";
import {reviewedIncidents} from "./incident-snapshots.ts";
import {isConflictRelated,MAX_WIRE_ITEMS,mergePublisherWire,publisherArticleKey,type WireItem,type WireStatus} from "./wire-publisher.ts";
export {isConflictRelated,MAX_WIRE_ITEMS,originalPublisherPublications,publisherWireItems} from "./wire-publisher.ts";
export type {WireItem,WireStatus} from "./wire-publisher.ts";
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
// Reviewed significant events can remain visible longer than unreviewed publisher leads.
// Explicit editorial Live Wire leads share the rolling source window independent of significance.
// This does not promote routine or unverified items into Key Global Developments.
function reviewedWireEligible(i:BriefItem,now:number,incidentIds:ReadonlySet<string>):boolean{
 const age=now-Date.parse(i.date);
 // Admit individually reviewed, concrete Al Jazeera liveblog developments; continue excluding raw blog/roundup pages.
 const reviewedLiveblog=i.reviewed&&i.liveWire===true&&/^https:\/\/(?:www\.)?aljazeera\.com\/(?:amp\/)?news\/liveblog\//i.test(i.url)&&isMaterialWireEvent({title:i.title});
 if(!Number.isFinite(age)||age<0||isWireNonEvent({title:i.title,url:reviewedLiveblog?undefined:i.url})||!i.reviewed)return false;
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
export function publishedIntelWire(now=Date.now(),publisherLeads:NewsItem[]=[]):WireItem[]{
 const incidents=fromReports(reviewedIncidents);
 const curated=selectIntelWire([...editorialBriefs,...incidents],now,new Set(incidents.map(i=>i.id)));
 const visibleReviewedIds=new Set(curated.filter(i=>i.status!=="Verification Pending").map(i=>i.id));
 const supersededUrls=new Set(editorialBriefs.filter(i=>visibleReviewedIds.has(i.id)).flatMap(i=>i.supersedesPublisherUrls??[]).map(publisherArticleKey));
 return mergePublisherWire(now,publisherLeads,curated,supersededUrls);
}
