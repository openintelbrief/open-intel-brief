import {headlineMarkers} from "./location-markers.ts";
import {isPolicyHeadline,isRoutineNonIntelNews} from "./news-relevance.ts";
import {plain,suitableHeadline} from "./feed-parsers.ts";
import type {EditorialSignificance,EditorialEvidenceConfidence} from "./editorial-priority.ts";
export type Severity='unrated'|'low'|'moderate'|'high'|'critical';
export const severityLabels:Record<Severity,string>={unrated:'Not rated',low:'Low',moderate:'Moderate',high:'High',critical:'Critical'};
export const severityGuide:Record<Severity,string>={unrated:'Insufficient evidence, allegation or incident under investigation.',low:'Limited confirmed impact; no meaningful loss of service or sensitive-data exposure reported.',moderate:'Documented but limited interruption or limited non-sensitive data impact.',high:'Substantial disruption, sensitive-data exposure or significant confirmed financial impact.',critical:'Confirmed severe, widespread or prolonged loss of essential services or serious public harm.'};
export type Evidence='company-confirmed'|'official-statement'|'news-reported'|'under-investigation'|'indexed';
export type ReportSource={name:string;url:string};
export type IncidentReport={id:string;countries:string[];topics:('cyber'|'grocery'|'fuel'|'protest')[];name:string;summary:string;date:string;dateType:'reported'|'indexed';status:Evidence;severity:Severity;reason:string;sources:ReportSource[];mode:'reviewed'|'automatic';significance?:EditorialSignificance;evidenceConfidence?:EditorialEvidenceConfidence};
import {mediaPublishers} from "./source-types.ts";
export const publishers:Record<string,string>={...mediaPublishers,"news.un.org":"UN News"};
export function publisher(url:string):{domain:string;name:string;url:string}|undefined{try{const u=new URL(url);const domain=publishers[u.hostname]?u.hostname:u.hostname.replace(/^(?:www[1-3]?|amp|edition|news|m)\./,'');if(u.protocol!=="https:"||u.username||u.password||!publishers[domain])return;u.hash='';return {domain,name:publishers[domain],url:u.href};}catch{return;}}
const cyber=/\b(cyber[- ]?(?:attack\w*|incident\w*|breach\w*|crime)|ransomware|data breach\w*|card skimming|card details\b.{0,32}\b(?:stolen|exposed)|payment details\b.{0,32}\b(?:stolen|exposed))\b/i;
const grocery=/\b(?:grocery|groceries|supermarket\w*|retail food|food shelves|store shelves)\b.{0,70}\b(?:shortage\w*|stockout\w*|stock[- ]?out\w*|empty|bare|supply gap\w*|supply disruption\w*)\b|\b(?:shortage\w*|stockout\w*|empty shelves|bare shelves|supply gap\w*|supply disruption\w*)\b.{0,70}\b(?:grocery|groceries|supermarket\w*|retail food)\b/i;
const fuel=/\b(?:fuel|petrol|gasoline|diesel)\b.{0,50}\b(?:shortage\w*|stockout\w*|out of stock|stations? (?:closed|empty))\b|\b(?:shortage\w*|stockout\w*|empty)\b.{0,40}\b(?:fuel|petrol|gasoline|diesel)\b/i;
const protest=/\b(?:protests?|demonstrations?|walkouts?)\b|\b(?:workers?|unions?|labou?r|industrial|teachers?|nurses?|rail|transport)\b.{0,40}\bstrikes?\b/i;
const uncertainty=/\b(?:alleged|allegedly|suspected|potential|potentially|possible|possibly|may|might|claims?|claimed|investigat\w*|no evidence|denies|denied|not affected|not compromised|threatens?|warnings?|warns of|could|risk of|prevent(?:ion|ing)?|drill|simulation|exercise)\b/i;
const sensitive=/\b(?:payment card|credit card|debit card|bank card|payment details|medical records|health records|financial details|social security numbers|sensitive personal data)\b/i;
const exposure=/\b(?:stolen|exposed|leaked|compromised|accessed|breached)\b/i;
const service=/\b(?:offline|outage|halted|disrupted|suspended|unavailable|shutdown|shut down)\b/i;
export function reportTopics(title:string):IncidentReport['topics']{const out:IncidentReport['topics']=[];if(cyber.test(title))out.push('cyber');if(grocery.test(title))out.push('grocery');if(fuel.test(title))out.push('fuel');if(protest.test(title))out.push('protest');return out;}
// Only assess explicitly reported effects. A headline never proves criticality or containment.
export function assessHeadline(title:string):{severity:Severity;reason:string}{
 if(uncertainty.test(title))return {severity:'unrated',reason:'Headline describes a possible, alleged or unresolved issue; no confirmed consequence inferred.'};
 if(sensitive.test(title)&&exposure.test(title))return {severity:'high',reason:'Headline reports exposure of sensitive information; provisional rating based on headline only.'};
 if(service.test(title))return {severity:'moderate',reason:'Headline reports service interruption; extent and duration not independently established.'};
 return {severity:'unrated',reason:'Headline does not establish the scale or consequences of an incident.'};
}
export function metadataReport(title:string,url:string,date:string,dateType:'reported'|'indexed',now=Date.now()):IncidentReport|undefined{
 title=plain(title);const p=publisher(url),stamp=Date.parse(date);if(!p||isPolicyHeadline(title)||isRoutineNonIntelNews({title,url})||!suitableHeadline(title)||!Number.isFinite(stamp)||stamp>now||stamp<now-30*86400000)return;
 const topics=reportTopics(title);if(!topics.length)return;const names=new Set(headlineMarkers(title).filter(m=>m.kind==='country').map(m=>m.label));const countries=Array.from(names).flatMap(name=>{const country=byCodeFromName(name);return country?[country]:[];});
 // Explicit, comparatively unambiguous subnational names. Never infer country from publisher.
 for(const [code,terms] of Object.entries({AU:/\b(?:New South Wales|Queensland|Tasmania|Western Australia|South Australia|Northern Territory|Canberra|Melbourne|Brisbane|Perth|Adelaide)\b/i,IN:/\b(?:Rajasthan|Maharashtra|Uttar Pradesh|Tamil Nadu|Karnataka|New Delhi|Mumbai)\b/i,GB:/\b(?:Scotland|Wales|Northern Ireland)\b/i,US:/\b(?:California|New York City|Washington DC)\b/i,CA:/\b(?:Ontario|Quebec|British Columbia)\b/i,JP:/\b(?:Tokyo|Osaka|Hokkaido)\b/i,NZ:/\b(?:Aotearoa|Auckland)\b/i})){if(terms.test(title)&&!countries.includes(code))countries.push(code);}
 // Publisher location is NOT an event location. Leave unmatched articles in the global search only.
 const assessment=topics.includes('cyber')?assessHeadline(title):{severity:'unrated' as const,reason:'This report does not measure the number of empty stores or the national scale of shortages.'};
 return {id:p.url,countries,topics,name:title,summary:'Publisher headline; read the linked article for context. Country tags are headline references, not verified incident locations.',date:new Date(stamp).toISOString(),dateType,status:'indexed',...assessment,sources:[{name:p.name,url:p.url}],mode:'automatic'};
}
// Reuse the directory rather than assuming that the publisher’s country is the incident country.
import {countries as directory} from './countries.ts';
function byCodeFromName(name:string){return directory.find(c=>c.name===name)?.code;}
export function gdeltDate(raw:unknown):string|undefined{if(typeof raw!=='string')return;const s=raw.replace(/[TZ]/g,'');if(!/^\d{14}$/.test(s))return;const iso=s.slice(0,4)+'-'+s.slice(4,6)+'-'+s.slice(6,8)+'T'+s.slice(8,10)+':'+s.slice(10,12)+':'+s.slice(12,14)+'Z';const stamp=Date.parse(iso);if(!Number.isFinite(stamp))return;return new Date(stamp).toISOString();}
export function parseGdeltDoc(raw:unknown,now=Date.now()):IncidentReport[]{const d=raw as {articles?:unknown[]};if(!d||!Array.isArray(d.articles))throw Error('GDELT search did not return articles');return d.articles.slice(0,250).flatMap(v=>{if(!v||typeof v!=='object')return [];const a=v as Record<string,unknown>;const date=gdeltDate(a.seendate);const r=typeof a.title==='string'&&typeof a.url==='string'&&date?metadataReport(a.title,a.url,date,'indexed',now):undefined;return r?[r]:[];});}
export function parseGkg(text:string,now=Date.now()):IncidentReport[]{const out:IncidentReport[]=[];for(const row of text.split('\n')){const f=row.split('\t');if(f.length!==27||!publisher(f[4]))continue;const title=f[26].match(/<PAGE_TITLE>([\s\S]{1,500}?)<\/PAGE_TITLE>/)?.[1];const publication=gdeltDate(f[26].match(/<PAGE_PRECISEPUBTIMESTAMP>(\d{14})<\/PAGE_PRECISEPUBTIMESTAMP>/)?.[1]);const indexed=gdeltDate(f[1]);if(!title||!indexed)continue;const r=metadataReport(title,f[4],publication??indexed,publication?'reported':'indexed',now);if(r)out.push(r);}return out;}
export function mergeReports(reviewed:IncidentReport[],automatic:IncidentReport[]){const urls=new Set(reviewed.flatMap(r=>r.sources.map(s=>s.url)));const names=new Set<string>();return [...reviewed,...automatic.filter(r=>!r.sources.some(s=>urls.has(s.url))&&!isRoutineNonIntelNews({title:r.name,url:r.sources[0]?.url})).sort((a,b)=>b.date.localeCompare(a.date)).filter(r=>{const key=r.name.toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');if(names.has(key)||(r.mode==='automatic'&&r.sources.some(s=>urls.has(s.url))))return false;names.add(key);r.sources.forEach(s=>urls.add(s.url));return true;})].sort((a,b)=>b.date.localeCompare(a.date));}
export function forCountry(items:IncidentReport[],code?:string){return code?items.filter(r=>r.countries.includes(code.toUpperCase())):items;}
