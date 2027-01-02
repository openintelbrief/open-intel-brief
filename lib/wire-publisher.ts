import type {BriefItem} from "./brief.ts";
import {countries} from "./countries.ts";
import {isRoutineNonIntelNews} from "./news-relevance.ts";
import {headlineCountryCodes,type NewsItem} from "./feed-parsers.ts";
import {isGenericWireHeadline,isRawWireLead,isWireNonEvent} from "./wire-eligibility.ts";

// Pure publisher processing: this module does not load editorial records at runtime.
export type WireStatus="Verified"|"Source-reported"|"Verification Pending";
export type WireItem={id:string;headline:string;title:string;summary:string;why:string;watch:string;status:WireStatus;conflictRelated:boolean;confidence:string;source:string;url:string;date:string;incidentDate?:string;dateType?:BriefItem["dateType"];countries?:string[]};
export const MAX_WIRE_ITEMS=50;
// Fallback window only: newest fifty distinct actual publication dates win.
const RAW_WIRE_WINDOW=7*86400000;
export function publisherArticleKey(url:string):string{
 try{const parsed=new URL(url);return parsed.hostname.toLowerCase().replace(/^www\./,"")+parsed.pathname.replace(/\/$/,"");}
 catch{return url;}
}
// Highlight strategic conflict reporting, not cyber attacks or generic diplomatic announcements.
export function isConflictRelated(i:Pick<BriefItem,"title"|"summary"|"topic">):boolean{
 const text=i.title+" "+i.summary;
 if(i.topic==="Cyber")return false;
 if(i.topic==="Military"&&/\bexplosions?\b/i.test(text))return true;
 return /\b(?:conflict-related development|armed conflict|armed clashes?|armed hostilities|border clashes?|border fighting|border tensions|ceasefire|air strikes?|airstrikes?|military intervention|military action|military strikes?|military involvement|military escalation|military operations?|naval confrontation|hostilities|fighting|shelling|missile strikes?|drone strikes?|bombardment|invasion|warfare|war|combat|cross-border attacks?|cross-border strikes?)\b/i.test(text);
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

// Match only a bare, directed country-to-country campaign-launch claim. A shared
// topic, country list, or the word "strike" alone is NOT proof of the same event.
// A new wave, casualties, a warning, a distinct location or speculative wording
// must stay separate for editorial review.
const countryNames=new Map(countries.map(c=>[c.name.toLowerCase(),c.code]));
for(const [name,code] of Object.entries({us:"US","united states":"US","united states of america":"US",american:"US",uk:"GB",britain:"GB",british:"GB",israeli:"IL",iranian:"IR",russian:"RU",ukrainian:"UA",chinese:"CN",cuban:"CU",indian:"IN",pakistani:"PK",turkish:"TR",french:"FR",saudi:"SA"}))countryNames.set(name,code);
const claimText=(s:string)=>s.toLowerCase().replace(/\bu\.s\./g,"us").replace(/\bu\.k\./g,"uk").replace(/[–—]/g,"-").replace(/\s+/g," ").trim().replace(/[.!]$/,"");
const countryFor=(s:string)=>countryNames.get(s.trim().replace(/^the /,""));
function campaignIdentity(actors:string,target:string):string|null{
 const parts=actors.trim().replace(/^the /,"").split(/\s+and\s+|\s*,\s*|\s*-\s*/);
 const codes=parts.map(countryFor),to=countryFor(target);
 if(!to||!codes.length||codes.some(c=>!c||c===to))return null;
 const from=[...new Set(codes)].sort().join("+");
 return "campaign-launch:"+from+">"+to;
}
function directCampaignClaim(s:string):string|null{
 let t=claimText(s);
 // The trailing attribution or generic lull is not a new material claim.
 t=t.replace(/,? (?:trump and israeli military say|(?:officials|military|president) (?:says?|confirms?))$/,"").replace(/ after (?:a )?(?:months?-?long|monthslong|months?-long|long) lull(?: in fighting)?$/,"");
 t=t.replace(/^[a-z][a-z .'-]{0,48} (?:says|confirms|announces) (?:that )?/,"");
 const m=t.match(/^(.{1,70}?) (?:have |has )?(?:launch(?:es|ed)?|resume(?:s|d)?|begin(?:s)?|began|start(?:s|ed)?) (?:an? )?(?:(?:new|fresh|renewed|major|joint|military|air) )*(?:air ?strikes?|strikes?|campaign|operation|attacks?) (?:against|on|in) (.{1,50})$/);
 return m?campaignIdentity(m[1],m[2]):null;
}
function confirmedCampaignClaim(i:WireItem):string|null{
 if(i.status!=="Verified")return null;
 const direct=directCampaignClaim(i.title);
 if(direct)return direct;
 // Some reviewed headlines describe a consequence, e.g. retaliation. Accept
 // an explicit confirmation of the launch in the FIRST sentence only; never
 // inherit the verification of incidental claims later in the same record.
 const first=claimText(i.summary).split(/\.\s/)[0];
 const m=first.match(/^[a-z][a-z .'-]{0,75} (?:publicly )?confirmed (?:a |that )?(?:new|fresh|renewed) (?:joint )?(.{1,70}?) (?:joint )?(?:air ?strikes?|strikes?|campaign|operation|attacks?) (?:against|on|in) (.{1,50})$/);
 return m?campaignIdentity(m[1],m[2]):null;
}
const CAMPAIGN_DUPLICATE_WINDOW=12*3600000;
function isConfirmedCampaignDuplicate(lead:WireItem,reviewed:WireItem[]):boolean{
 const claim=directCampaignClaim(lead.title);
 if(!claim)return false;
 return reviewed.some(item=>confirmedCampaignClaim(item)===claim&&Math.abs(Date.parse(lead.date)-Date.parse(item.date))<=CAMPAIGN_DUPLICATE_WINDOW);
}

export function mergePublisherWire(now:number,publisherLeads:NewsItem[],curated:WireItem[]=[],supersededUrls:ReadonlySet<string>=new Set()):WireItem[]{
 const key=(s:string)=>s.toLowerCase().replace(/^verification pending\s*[:—–-]?\s*/i,"").replace(/^(?:\((?:urgent|breaking|lead(?:\s*\d+)?|update(?:\s*\d+)?)\)|\[(?:urgent|breaking|lead(?:\s*\d+)?|update(?:\s*\d+)?)\])\s*/i,"").replace(/[^\p{L}\p{N}]/gu,"");
 // Prefer reviewed entries for the identical URL/headline even if an automatic feed later republishes it.
 const seenUrls=new Set(curated.map(i=>publisherArticleKey(i.url))),seenTitles=new Set(curated.map(i=>key(i.title)));
 // Group only a few unambiguous recurring same-event headline variants; keep unrelated events separate.
 const eventKey=(s:string)=>{const t=s.toLowerCase(),countries=headlineCountryCodes(s).sort().join("|");if(countries&&/\bpresidential election\b/.test(t))return "presidential-election:"+countries;if(countries&&/\b(?:lawmakers?|congress(?:ional)?|parliament(?:ary)?)\b/.test(t)&&/\bmilitary (?:action|intervention)\b/.test(t)&&/\b(?:warn|oppose|opposition|reject|against)\w*\b/.test(t))return "legislative-intervention-opposition:"+countries;const m=s.match(/^(?:Regional security and diplomatic report|Conflict-related development) · (.+)$/i);return m?m[0].split(" · ")[0].toLowerCase()+":"+m[1].split(" / ").map(x=>x.trim()).sort().join("|").toLowerCase():null;};
 const seenEvents=new Set(curated.map(i=>eventKey(i.title)).filter(Boolean));
 const leads=publisherWireItems(publisherLeads,now).sort((a,b)=>Date.parse(b.date)-Date.parse(a.date)).filter(i=>{const label=key(i.title),event=eventKey(i.title),url=publisherArticleKey(i.url);if(supersededUrls.has(url)||seenUrls.has(url)||seenTitles.has(label)||event&&seenEvents.has(event)||isConfirmedCampaignDuplicate(i,curated))return false;seenUrls.add(url);seenTitles.add(label);if(event)seenEvents.add(event);return true;});
 return [...curated,...leads].sort((a,b)=>Date.parse(b.date)-Date.parse(a.date)||a.id.localeCompare(b.id)).slice(0,MAX_WIRE_ITEMS);
}

