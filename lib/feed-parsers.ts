import {headlineMarkers} from "./location-markers.ts";
import {countries,byCode} from "./countries.ts";
import {isRawWireLead,publicConsequence} from "./wire-eligibility.ts";
import type {SourceType} from "./source-types.ts";
import {primaryCategory,relevanceTags,isRoutineNonIntelNews,type NewsScope} from "./news-relevance.ts";
/** Small, fail-closed parsers for fixed publisher feeds. No upstream HTML is rendered. */
export function plain(s:string):string{
 return s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g,"$1").replace(/<[^>]*>/g," ").replace(/&(#x[0-9a-f]+|#\d+|amp|lt|gt|quot|apos|nbsp|ndash|mdash|rsquo|lsquo|rdquo|ldquo);/gi,(_,e:string)=>{
  if(e[0]==="#"){const v=e[1].toLowerCase()==="x"?parseInt(e.slice(2),16):Number(e.slice(1));return v>0&&v<=0x10ffff?String.fromCodePoint(v):"";}
  return ({amp:"&",lt:"<",gt:">",quot:'"',apos:"'",nbsp:" ",ndash:"–",mdash:"—",rsquo:"’",lsquo:"‘",rdquo:"”",ldquo:"“"} as Record<string,string>)[e.toLowerCase()]??"";
 }).replace(/\s+/g," ").trim();
}
export type FeedSource={id:string;name:string;url:string;region:string;kind:string;hosts:string[];sourceType?:SourceType;rss1PublicationDate?:boolean};
export type NewsItem={id:string;title:string;url:string;published:string;source:string;region:string;category:string;sourceType?:SourceType;dateType?:"published"|"indexed"|"reviewed";countries?:string[];scopeTags?:Exclude<NewsScope,"world">[];strategic?:boolean;wireEligible?:boolean;maritimePolicy?:boolean;maritimeSecurity?:boolean};
export const feedSources:FeedSource[]=[
 {id:"un",name:"UN News",url:"https://news.un.org/feed/subscribe/en/news/all/rss.xml",region:"Global",kind:"World",hosts:["news.un.org"]},
 ...[["africa","Africa"],["asia-pacific","Asia-Pacific"],["europe","Europe"],["americas","Americas"],["middle-east","Middle East"]].map(([id,region])=>({id:"un-"+id,name:"UN News",url:"https://news.un.org/feed/subscribe/en/news/region/"+id+"/feed/rss.xml",region,kind:"World",hosts:["news.un.org"]})),
 {id:"eia",name:"U.S. Energy Information Administration",url:"https://www.eia.gov/rss/todayinenergy.xml",region:"Global",kind:"Energy",hosts:["eia.gov","www.eia.gov"]},
 {id:"fed",name:"Federal Reserve",url:"https://www.federalreserve.gov/feeds/press_all.xml",region:"Americas",kind:"Economy",hosts:["www.federalreserve.gov","federalreserve.gov"]},
 {id:"ecb",name:"European Central Bank",url:"https://www.ecb.europa.eu/rss/press.html",region:"Europe",kind:"Economy",hosts:["www.ecb.europa.eu","ecb.europa.eu"]},
 {id:"uk",name:"UK Government",url:"https://www.gov.uk/search/news-and-communications.atom",region:"Europe",kind:"World",hosts:["www.gov.uk","gov.uk"]},
];
// Direct publisher RSS metadata feeds supplement the sampled GDELT index. No article body is stored.
export const mediaFeedSources:FeedSource[]=[
 {id:"bbc-world",name:"BBC News",url:"https://feeds.bbci.co.uk/news/world/rss.xml",region:"Global",kind:"World",hosts:["www.bbc.com","bbc.com","www.bbc.co.uk","bbc.co.uk"]},
 ...[["africa","Africa"],["middle_east","Middle East"],["asia","Asia-Pacific"],["latin_america","Americas"]].map(([id,region])=>({id:"bbc-"+id,name:"BBC News",url:"https://feeds.bbci.co.uk/news/world/"+id+"/rss.xml",region,kind:"World",hosts:["www.bbc.com","bbc.com","www.bbc.co.uk","bbc.co.uk"]})),
 {id:"aljazeera",name:"Al Jazeera",url:"https://www.aljazeera.com/xml/rss/all.xml",region:"Global",kind:"World",hosts:["www.aljazeera.com","aljazeera.com"]},
 {id:"guardian",name:"The Guardian",url:"https://www.theguardian.com/world/rss",region:"Global",kind:"World",hosts:["www.theguardian.com","theguardian.com"]},
 {id:"france24",name:"France 24",url:"https://www.france24.com/en/rss",region:"Global",kind:"World",hosts:["www.france24.com","france24.com"]},
 {id:"dw",name:"DW",url:"https://rss.dw.com/xml/rss-en-all",region:"Global",kind:"World",hosts:["www.dw.com","dw.com"]},
 {id:"npr",name:"NPR",url:"https://feeds.npr.org/1004/rss.xml",region:"Global",kind:"World",hosts:["www.npr.org","npr.org"]},
 {id:"rnz",name:"RNZ",url:"https://www.rnz.co.nz/rss/world.xml",region:"Global",kind:"World",hosts:["www.rnz.co.nz","rnz.co.nz"]},
 {id:"rte",name:"RTÉ News",url:"https://www.rte.ie/feeds/rss/?index=/news/world/",region:"Global",kind:"World",hosts:["www.rte.ie","rte.ie"]},
 {id:"abc-world",name:"ABC News",url:"https://www.abc.net.au/news/feed/51120/rss.xml",region:"Global",kind:"World",hosts:["www.abc.net.au","abc.net.au"]},
 {id:"cna",name:"CNA",url:"https://www.channelnewsasia.com/api/v1/rss-outbound-feed?_format=xml",region:"Asia-Pacific",kind:"World",hosts:["www.channelnewsasia.com","channelnewsasia.com"]},
 {id:"globalvoices",name:"Global Voices",url:"https://globalvoices.org/feed/",region:"Global",kind:"World",hosts:["globalvoices.org","www.globalvoices.org"]}
].map(s=>({...s,sourceType:"media" as const}));
export function headlineCountryCodes(title:string){return [...new Set(headlineMarkers(title).filter(m=>m.kind==="country").flatMap(m=>{const c=countries.find(c=>c.name===m.label);return c?[c.code]:[];}))];}
export function broadRegion(codes:string[],fallback:string){const regions=[...new Set(codes.map(c=>byCode(c)?.region).filter(Boolean))];return regions.length===1?regions[0]!:fallback;}
// Keep strategic awareness of sensitive conflict reporting without republishing casualty,
// weapon, exact incident or current military movement details. These are source-linked leads.
export function strategicHeadline(title:string):{title:string;countries:string[];category:string;scopeTags:Exclude<NewsScope,"world">[];strategic:boolean;maritimePolicy?:boolean;maritimeSecurity?:boolean}|null{
 if(isRoutineNonIntelNews({title}))return null;
 const codes=headlineCountryCodes(title);
 // Select only high-level maritime policy/industrial reporting, not current ship movements.
 const maritimePolicy=/\b(?:naval|navy|maritime|shipbuilding)\b/i.test(title)&&/\b(?:procurement|shipbuilding|budget|legislation|contract|industrial policy|treaty|policy reform|funding|export agreement)\b/i.test(title)&&! /\b(?:deploy\w*|port visits?|arriv\w*|depart\w*|spotted|position\w*|sail\w*|patrol\w*|exercise\w*|drill\w*|operat\w*|locations?|route\w*|strike\w*|attack\w*|missiles?|drones?|warships?|carrier|frigate|destroyer|submarine|USS|HMS|INS|HMAS)\b/i.test(title);
 if(maritimePolicy&&codes.length){const label="Maritime policy / procurement report · "+codes.slice(0,4).map(c=>byCode(c)?.name??c).join(" / ");return {title:label,countries:codes,category:"Military",scopeTags:["military","geopolitical"],strategic:true,maritimePolicy:true};}
 // Regional maritime security and commercial disruption only; no platforms, tracks or precise sightings.
 const maritimeSecurity=/\b(?:maritime|shipping|commercial shipping|merchant shipping|shipping lanes|strait of hormuz|red sea|suez canal)\b/i.test(title)&&/\b(?:security|trade|disruption\w*|piracy|insurance|sanctions|shipping costs?|navigation rights|access restrictions)\b/i.test(title)&&suitableHeadline(title)&&!/\b(?:deploy\w*|port visits?|arriv\w*|depart\w*|spotted|position\w*|sail\w*|patrol\w*|exercise\w*|drill\w*|operat\w*|locations?|route\w*|vessels?|ships?|coordinates)\b/i.test(title);
 if(maritimeSecurity&&codes.length){const label="Maritime security / trade report · "+codes.slice(0,4).map(c=>byCode(c)?.name??c).join(" / ");return {title:label,countries:codes,category:"Military",scopeTags:["military","geopolitical"],strategic:true,maritimeSecurity:true};}
 // Legislative reaction is a distinct political event, not a new military operation.
 // Construct only a broad, attributed description; never carry operational details through.
 if(codes.length&&/\b(?:lawmakers?|legislators?|senators?|members of parliament|congressmembers?)\b.{0,55}\b(?:condemn(?:s|ed)?|criticis(?:e|es|ed)|criticiz(?:e|es|ed)|oppos(?:e|es|ed))\b.{0,75}\b(?:airstrikes?|air strikes?|military strikes?|military action|military intervention)\b/i.test(title)){
  const actor=/\b(?:Democratic and Republican lawmakers|Republican and Democratic lawmakers|US lawmakers|U\.S\. lawmakers|American lawmakers)\b/i.test(title)&&codes.includes("US")?"US lawmakers":"Lawmakers";
  const bipartisan=/\b(?:Democratic and Republican lawmakers|Republican and Democratic lawmakers)\b/i.test(title)&&actor==="US lawmakers";
  const label=(bipartisan?"US lawmakers from both parties":actor)+(/\bcondemn(?:s|ed)?\b/i.test(title)?" condemn military action · ":" criticise military action · ")+codes.slice(0,4).map(c=>byCode(c)?.name??c).join(" / ");
  return {title:label,countries:codes,category:"Geopolitics",scopeTags:["geopolitical"],strategic:true};
 }
 // Report explicit non-operational diplomatic and civilian consequences, rather than
 // losing them to a generic conflict label. The original is still used for eligibility.
 const consequence=publicConsequence(title);
 if(consequence&&codes.length){
  const label=consequence.label+" · "+codes.slice(0,4).map(c=>byCode(c)?.name??c).join(" / ");
  return {title:label,countries:codes,category:consequence.category,scopeTags:relevanceTags({title:label,category:consequence.category,countries:codes}),strategic:true};
 }
 // Explosion reports use a neutral country-level label. Do not assert the source left the cause unresolved.
 if(codes.length&&(/\bexplosions?\b/i.test(title)||/\bblasts?\b/i.test(title)&&/\b(?:fire|smoke|detonation|heard|rocked|rock|explosion)\b/i.test(title))&&!/\b(?:sports?|box office|sales|profits|population|growth|music|celebrity|AI innovation|online popularity|prices)\b/i.test(title)){
  const conflict=/\b(?:military|airstrikes?|armed conflict|ceasefire|strikes?|hostilities)\b/i.test(title);
  const label="Explosions reported · "+codes.slice(0,3).map(c=>byCode(c)?.name??c).join(" / ");return {title:label,countries:codes,category:conflict?"Military":"Civil stability",scopeTags:conflict?["military","geopolitical"]:["stability"],strategic:true};
 }
 const violent=/\b(?:airstrikes?|strikes?|shelling|missiles?|drones?|attacks?|clashes?|fighting|hostilities|bombing|incursion|warships?|aircraft carriers?|submarines?|destroyers?|frigates?|military deployment|troops?|armed forces|military action|naval|USS|HMS|INS|HMAS|deployment)\b/i.test(title);
 const tactical=/\b(?:warships?|aircraft carriers?|submarines?|frigates?|destroyers?|troops?|military deployment|ship movements?|spotted|positioned|deployed|naval|USS|HMS|INS|HMAS|deployment)\b/i.test(title);
 if((!suitableHeadline(title)||tactical)&&violent&&codes.length){
  const names=codes.slice(0,4).map(c=>byCode(c)?.name??c).join(" / ");
  const diplomatic=/\b(?:denies|accus\w*|diplomac\w*|talks|negotiat\w*|tensions|warn\w*|ceasefire|government|minister)\b/i.test(title);
  const label=(diplomatic?"Regional security and diplomatic report":"Conflict-related development")+" · "+names;
  return {title:label,countries:codes,category:diplomatic?"Geopolitics":"Military",scopeTags:relevanceTags({title:label,category:diplomatic?"Geopolitics":"Military",countries:codes,summary:"Armed conflict; regional security"}),strategic:true};
 }
 if(!suitableHeadline(title)||tactical)return null;
 const category=primaryCategory(title,"World");
 return {title,countries:codes,category,scopeTags:relevanceTags({title,category,countries:codes}),strategic:false};
}

const tag=(raw:string,name:string)=>plain(raw.match(new RegExp("<"+name+"(?:\\s[^>]*)?>([\\s\\S]*?)</"+name+">","i"))?.[1]??"");
function safeUrl(raw:string,source:FeedSource){
 try{const u=new URL(raw);if(u.protocol!=="https:"||u.username||u.password||!source.hosts.includes(u.hostname))return "";u.hash="";return u.href;}catch{return "";}
}
export function category(title:string,kind:string){return primaryCategory(title,kind);}
// Headlines only. Omit violent incident details and operational/tactical material.
export function suitableHeadline(title:string){return title.length>5&&title.length<=240&&!/\b(kill(?:s|ed|ing)?|dead|die|died|dying|deaths?|fatalit\w*|casualt\w*|injur\w*|wounded|gun\w*|shoot\w*|massacre|bomb\w*|missiles?|drones?|attack\w*|assault\w*|ambush\w*|weapon\w*|ammunition|explos\w*|troop movements?|coordinates?|targeting|airstrikes?|shelling|frontline advances?|warships?|aircraft carriers?|submarines?|destroyers?|frigates?|USS|HMS|INS|HMAS)\b/i.test(title.replace(/\b(?:cyber[- ]?attack\w*|ransomware attack\w*|card[- ]skimming attack\w*)\b/gi,"cyberincident"));}
export function parseNews(xml:string,source:FeedSource,now=Date.now(),wireOnly=false):NewsItem[]{
 const rdf=/<rdf:RDF(?:\s|>)/i.test(xml);
 if(!rdf&&!/<(?:rss|feed)(?:\s|>)/i.test(xml))throw Error("Not a recognised feed");
 const nodes=[...xml.matchAll(/<(item|entry)(?:\s[^>]*)?>([\s\S]*?)<\/\1>/gi)].slice(0,100);
 return nodes.flatMap(([,kind,raw])=>{
  const rawTitle=tag(raw,"title");const signal=source.sourceType==="media"?strategicHeadline(rawTitle):null;if(source.sourceType==="media"?!signal:!suitableHeadline(rawTitle))return [];
  const title=signal?.title??rawTitle;
  let url=tag(raw,"link");if(kind.toLowerCase()==="entry"){
   const links=[...raw.matchAll(/<link\b([^>]*?)\/?\s*>/gi)].map(m=>m[1]);
   const l=links.find(a=>/\brel\s*=\s*["']alternate["']/i.test(a))??links.find(a=>! /\brel\s*=/i.test(a));
   url=plain(l?.match(/\bhref\s*=\s*["']([^"']+)["']/i)?.[1]??"");
  }
  url=safeUrl(url,source);
  // RSS 1.0 source-specific publication metadata: never treat Atom updated as publication.
  const publication=tag(raw,"pubDate")||tag(raw,"published")||(rdf&&source.rss1PublicationDate?tag(raw,"dc:date"):"");
  // Atom's updated stamp alone is not proof that an article was just published.
  if(wireOnly&&!publication)return [];
  const stamp=Date.parse(publication||tag(raw,"updated"));
  if(!url||isRoutineNonIntelNews({title:rawTitle,url,category:source.kind})||!Number.isFinite(stamp)||stamp>now||stamp<now-45*86400000)return [];
  // Use all original RSS/Atom section labels, including those following a generic first category.
  const sections=[...raw.matchAll(/<category\b([^>]*?)(?:\/>|>([\s\S]*?)<\/category>)/gi)].flatMap(m=>[plain(m[2]??""),plain(m[1].match(/\blabel\s*=\s*["']([^"']+)["']/i)?.[1]??""),plain(m[1].match(/\bterm\s*=\s*["']([^"']+)["']/i)?.[1]??"")]);
  if(sections.some(category=>isRoutineNonIntelNews({title:rawTitle,url,category:category.replace(/[-_]/g," ")})))return [];
  if(wireOnly&&!isRawWireLead({title:rawTitle,url,sections,category:signal?.category??source.kind}))return [];
  const codes=signal?.countries??headlineCountryCodes(title);
  if(source.sourceType==="media"&&!signal?.scopeTags.length&&!codes.length)return [];
  return [{id:url,title,url,published:new Date(stamp).toISOString(),source:source.name,sourceType:source.sourceType??"official",dateType:"published",region:source.sourceType==="media"?broadRegion(codes,source.region):source.region,category:signal?.category??category(title,source.kind),countries:codes,scopeTags:signal?.scopeTags,strategic:signal?.strategic,...(wireOnly?{wireEligible:true}:{}),maritimePolicy:signal?.maritimePolicy,maritimeSecurity:signal?.maritimeSecurity}];
 });
}
export function dedupeNews(items:NewsItem[]){const seen=new Set<string>(),urls=new Set<string>();return items.filter(i=>!isRoutineNonIntelNews(i)).sort((a,b)=>b.published.localeCompare(a.published)||(Number(a.region==="Global")-Number(b.region==="Global"))).filter(i=>{const k=i.strategic?i.url:i.title.toLowerCase().replace(/[^a-z0-9]/g,"");if(seen.has(k)||urls.has(i.url))return false;seen.add(k);urls.add(i.url);return true;});}
export function parseKev(raw:unknown,now=Date.now()){
 if(!raw||typeof raw!=="object")throw Error("Malformed catalogue");
 const o=raw as {dateReleased?:unknown;count?:unknown;vulnerabilities?:unknown};
 if(typeof o.dateReleased!=="string"||!Number.isFinite(Date.parse(o.dateReleased))||Date.parse(o.dateReleased)>now+86400000||!Array.isArray(o.vulnerabilities)||typeof o.count!=="number"||o.count!==o.vulnerabilities.length)throw Error("Malformed catalogue");
 const days=new Map<string,number>();for(const item of o.vulnerabilities){const d=item?.dateAdded;if(typeof d==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d))&&Date.parse(d)<=now+86400000)days.set(d,(days.get(d)??0)+1);}
 const recent=[...days.entries()].sort(([a],[b])=>a.localeCompare(b)).slice(-12).map(([period,value])=>({period,value}));
 return {count:o.count,date:o.dateReleased.slice(0,10),recent,added30:[...days].filter(([d])=>Date.parse(d)>=now-30*86400000).reduce((a,[,n])=>a+n,0)};
}
