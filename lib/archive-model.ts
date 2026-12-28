import {byCode} from "./countries.ts";
import {isRoutineNonIntelNews} from "./news-relevance.ts";
import type {NewsItem} from "./feed-parsers.ts";
import {sourceTypeForUrl} from "./source-types.ts";
export type ArchiveReport=NewsItem & { firstSeen:string; lastSeen:string };
export type ArchiveFilters={country:string;category:string;query:string;days:number;reviewed:boolean;page:number};
export const archiveCategories=["Geopolitics","Military","Energy","Economy","Civil stability","Cyber","World","Infrastructure","Policy"];
export const archivePageSize=40;
export function canonicalArticleUrl(raw:string){
 try{const u=new URL(raw);if(u.protocol!=="https:"||u.username||u.password||u.href.length>2048)return null;u.hash="";for(const k of [...u.searchParams.keys()])if(/^utm_|^(?:fbclid|gclid|mc_cid|mc_eid)$/i.test(k))u.searchParams.delete(k);return u.href;}catch{return null;}
}
export function archiveCandidates(items:NewsItem[],observed:string):ArchiveReport[]{
 const time=Date.parse(observed);if(!Number.isFinite(time))return [];
 const map=new Map<string,ArchiveReport>();
 for(const i of items){
  const url=canonicalArticleUrl(i.url),date=Date.parse(i.published);
  if(!url||!Number.isFinite(date)||date>time||!i.title||!i.source||i.title.length>240||isRoutineNonIntelNews(i))continue;
  const row:ArchiveReport={id:url,url,title:i.title,source:i.source.slice(0,160),published:new Date(date).toISOString(),dateType:i.dateType??"published",sourceType:i.sourceType??sourceTypeForUrl(url),region:i.region,category:i.category,countries:[...new Set((i.countries??[]).filter(c=>!!byCode(c)))],strategic:!!i.strategic,scopeTags:i.scopeTags,firstSeen:observed,lastSeen:observed};
  const prev=map.get(url);
  if(!prev||row.dateType==="reviewed"||prev.dateType==="indexed"&&row.dateType==="published")map.set(url,row);
 }
 return [...map.values()];
}
type Param=string|string[]|undefined;
export function parseArchiveFilters(p:Record<string,Param>):ArchiveFilters{
 const value=(k:string)=>typeof p[k]==="string"?p[k] as string:"";
 const country=value("country").toUpperCase(),category=value("category"),days=Number(value("days")),page=Number(value("page"));
 return {country:byCode(country)?country:"",category:archiveCategories.includes(category)?category:"",query:value("q").trim().slice(0,100),days:[0,7,30,90,365].includes(days)&&value("days")!==""?days:30,reviewed:value("reviewed")==="1",page:Number.isSafeInteger(page)&&page>0?Math.min(page,10000):1};
}
export function archiveFilterQuery(f:ArchiveFilters,page=f.page){
 const s=new URLSearchParams();if(f.country)s.set("country",f.country);if(f.category)s.set("category",f.category);if(f.query)s.set("q",f.query);s.set("days",String(f.days));if(f.reviewed)s.set("reviewed","1");if(page>1)s.set("page",String(page));return s.toString();
}
export function filterArchive(rows:ArchiveReport[],f:ArchiveFilters,now=Date.now()){
 const query=f.query.toLowerCase();
 return rows.filter(r=>!isRoutineNonIntelNews(r)&&(!f.country||r.countries?.includes(f.country))&&(!f.category||r.category===f.category)&&(!f.reviewed||r.dateType==="reviewed")&&(!f.days||Date.parse(r.published)>=now-f.days*86400000)&&(!query||r.title.toLowerCase().includes(query)||r.source.toLowerCase().includes(query))).sort((a,b)=>b.published.localeCompare(a.published)||a.url.localeCompare(b.url));
}
const stop=new Set("about after again amid among announces before being between could first from have into more news over says said than that their there these they this those through under update upon were what when where which while will with would report reports reported".split(" "));
function words(s:string){return new Set(s.toLowerCase().normalize("NFKC").match(/[\p{L}\p{N}]{3,}/gu)?.filter(w=>!stop.has(w))??[]);}
export function likelyRelated(a:ArchiveReport,b:ArchiveReport){
 if(a.url===b.url||a.strategic||b.strategic||a.category!==b.category||Math.abs(Date.parse(a.published)-Date.parse(b.published))>48*3600000)return false;
 if(!a.countries?.some(c=>b.countries?.includes(c)))return false;
 const x=words(a.title),y=words(b.title),common=[...x].filter(w=>y.has(w)).length;
 // Conservative lexical matching, not an assertion of identity or independent confirmation.
 return common>=5&&common/new Set([...x,...y]).size>=.65;
}
export function groupArchive(rows:ArchiveReport[]){
 const groups:ArchiveReport[][]=[];
 for(const row of [...rows].sort((a,b)=>b.published.localeCompare(a.published)||a.url.localeCompare(b.url))){
  const group=groups.find(g=>g.every(r=>likelyRelated(r,row)));
  if(group)group.push(row);else groups.push([row]);
 }
 return groups;
}
