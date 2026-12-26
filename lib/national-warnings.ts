import {wmoWarningSources} from "./wmo-warning-sources.ts";
import {plain} from "./feed-parsers.ts";
import {countries,byCode} from "./countries.ts";
export type PublicWarning={id:string;country:string;source:string;url:string;kind:"official"|"disaster";severity:"Severe"|"Extreme";event:string;hazard?:"weather"|"civil"|"disaster"|"other";expires:string;issued:string};
export type WarningSource={id:string;country?:string;name:string;url:string;kind:"cap"|"nws"|"gdacs"};
// Fixed official/public CAP endpoints from the WMO register and national authorities.
export const warningSources:WarningSource[]=[
 {id:"us-nws",country:"US",name:"US National Weather Service",url:"https://api.weather.gov/alerts/active?status=actual&severity=Severe,Extreme",kind:"nws"},
 {id:"au-bom",country:"AU",name:"Australian Bureau of Meteorology (WMO)",url:"https://severeweather.wmo.int/v2/cap-alerts/au-bom-en/rss.xml",kind:"cap"},
 {id:"nz-nema",country:"NZ",name:"NZ National Emergency Management Agency",url:"https://alerthub.civildefence.govt.nz/rss/pwp",kind:"cap"},
 {id:"nz-met",country:"NZ",name:"New Zealand MetService",url:"https://alerts.metservice.com/cap/rss",kind:"cap"},
 {id:"bh-meteo",country:"BH",name:"Bahrain Meteorological Directorate (WMO)",url:"https://cap-sources.s3.amazonaws.com/bh-meteo-en/rss.xml",kind:"cap"},
 {id:"in-ndma",country:"IN",name:"India National Disaster Management Authority",url:"https://sachet.ndma.gov.in/cap_public_website/rss/rss_india.xml",kind:"cap"},
 {id:"af-andma",country:"AF",name:"Afghanistan National Disaster Management Authority (WMO)",url:"https://cap-sources.s3.amazonaws.com/af-andma-en/rss.xml",kind:"cap"},
 {id:"ir-met",country:"IR",name:"Iran Meteorological Organization (WMO)",url:"https://cap-sources.s3.amazonaws.com/ir-irimo-en/rss.xml",kind:"cap"},
 {id:"iq-met",country:"IQ",name:"Iraq Meteorological Organization (WMO)",url:"https://cap-sources.s3.amazonaws.com/iq-imos-en/rss.xml",kind:"cap"},
 {id:"de-dwd",country:"DE",name:"German Meteorological Service",url:"https://www.dwd.de/DWD/warnungen/cap-feed/en/rss.xml",kind:"cap"},
 {id:"fi-fmi",country:"FI",name:"Finnish Meteorological Institute",url:"https://alerts.fmi.fi/cap/feed/rss_en-GB.rss",kind:"cap"},
 {id:"ie-met",country:"IE",name:"Met Éireann",url:"https://www.met.ie/warningsxml/rss.xml",kind:"cap"},
 {id:"et-met",country:"ET",name:"Ethiopian Meteorological Institute",url:"https://www.ethiomet.gov.et/api/cap/rss.xml",kind:"cap"},
 {id:"tz-met",country:"TZ",name:"Tanzania Meteorological Agency (WMO)",url:"https://cap-sources.s3.amazonaws.com/tz-tma-en/rss.xml",kind:"cap"},
 {id:"bb-dem",country:"BB",name:"Barbados Department of Emergency Management",url:"https://brb-primary.capews.com/capews/public/atom?type=cap",kind:"cap"},
 {id:"ar-met",country:"AR",name:"Argentina National Meteorological Service",url:"https://ssl.smn.gob.ar/CAP/AR.php",kind:"cap"},
 ...([["GB","united-kingdom","UK Met Office"],["FR","france","Météo-France"],["UA","ukraine","Ukrainian Hydrometeorological Center"],["IL","israel","Israel Meteorological Service"],["IT","italy","Italian meteorological service"]] as const).map(([country,slug,name])=>({id:"meteo-"+country,country,name,url:"https://feeds.meteoalarm.org/feeds/meteoalarm-legacy-atom-"+slug,kind:"cap" as const})),
 ...wmoWarningSources,
 {id:"gdacs",name:"Global Disaster Alert and Coordination System (GDACS)",url:"https://www.gdacs.org/xml/rss.xml",kind:"gdacs"}
];
const tag=(raw:string,name:string)=>plain(raw.match(new RegExp("<"+name+"(?:\\s[^>]*)?>([\\s\\S]*?)</"+name+">","i"))?.[1]??"");
const stamp=(s:string)=>Date.parse(s);
const iso=(s:string)=>new Date(stamp(s)).toISOString();
const severe=(s:string):s is PublicWarning["severity"]=>s==="Extreme"||s==="Severe";
const inEffect=(sent:string,expires:string,now:number)=>Number.isFinite(stamp(sent))&&stamp(sent)<=now&&stamp(expires)>now&&stamp(expires)<=now+30*86400000;
function civilEvent(event:string,category:string){
 // Broad public-safety label only for security alerts; never reproduce location, timings or tactical details.
 if(/air[ -]raid|air[ -]alert/i.test(event))return "Air-raid public safety warning";
 if(/\bsirens?\b/i.test(event))return "Official siren warning";
 if(/security|safety|rescue|cbrne/i.test(category)||/attack|missile|military|security threat|shoot|explos/i.test(event))return "Civil protection warning";
 return event.length>0&&event.length<=90?event:"Severe hazard warning";
}
export function warningHazard(event:string,category:string):NonNullable<PublicWarning["hazard"]>{
 if(/air[ -]raid|air[ -]alert|siren|civil protection|evacuat|security|attack|missile|shelter in place|public safety/i.test(event)||/security|safety|rescue|cbrne|health|infra|transport/i.test(category))return "civil";
 if(/earthquake|tsunami|volcan|landslide|wildfire|fire/i.test(event)||/geo|fire/i.test(category))return "disaster";
 if(/\bmet\b/i.test(category)||/weather|storm|flood|cyclone|tornado|hurricane|typhoon|rain|wind|snow|heat|cold|drought|fog|ice|thunder|avalanche/i.test(event))return "weather";
 return "other";
}
function allowedLink(raw:string,source:WarningSource){
 if(!raw)return null;try{const u=new URL(raw,source.url),base=new URL(source.url);if(u.protocol!=="https:"||u.username||u.password||u.port||u.hostname!==base.hostname)return null;
 // Shared WMO storage must not cross to another authority's bucket/path.
 if(base.hostname==="cap-sources.s3.amazonaws.com"||base.hostname==="severeweather.wmo.int"){const prefix=base.pathname.slice(0,base.pathname.lastIndexOf("/")+1);if(!u.pathname.startsWith(prefix))return null;}
 return u.href;}catch{return null;}
}
export type CapMessage={key:string;references:string[];type:string;warning:PublicWarning|null};
export function parseCap(xml:string,source:WarningSource,url:string,now=Date.now()):CapMessage|null{
 if(!source.country||!allowedLink(url,source)||!/<(?:\w+:)?alert(?:\s|>)/i.test(xml))return null;
 const raw=xml.replace(/(<\/?)[\w-]+:/g,"$1");
 if(tag(raw,"status")!=="Actual"||tag(raw,"scope")!=="Public")return null;
 const id=tag(raw,"identifier"),sender=tag(raw,"sender"),type=tag(raw,"msgType"),sent=tag(raw,"sent");
 if(!id||!sender||!Number.isFinite(stamp(sent))||stamp(sent)>now||!["Alert","Update","Cancel"].includes(type))return null;
 const key=sender+","+id;
 const references=tag(raw,"references").split(/\s+/).filter(Boolean).map(r=>r.split(",").slice(0,2).join(","));
 let warning:PublicWarning|null=null;
 if(type!=="Cancel"){
 const infos=[...raw.matchAll(/<info(?:\s[^>]*)?>([\s\S]*?)<\/info>/gi)].map(m=>m[1]);
 const english=infos.filter(i=>!tag(i,"language")||/^en(?:[-_]|$)/i.test(tag(i,"language")));
 for(const info of english){
  const severity=tag(info,"severity"),expires=tag(info,"expires"),effective=tag(info,"effective")||sent;
  const urgency=tag(info,"urgency"),certainty=tag(info,"certainty");
  if(!severe(severity)||!["Immediate","Expected"].includes(urgency)||!["Observed","Likely"].includes(certainty)||!inEffect(sent,expires,now)||!Number.isFinite(stamp(effective))||stamp(effective)>now)continue;
  warning={id:source.id+":"+key,country:source.country,source:source.name,url,kind:"official",severity,event:civilEvent(tag(info,"event"),tag(info,"category")),hazard:warningHazard(tag(info,"event"),tag(info,"category")),expires:iso(expires),issued:iso(sent)};break;
 }
 }
 return {key,references,type,warning};
}
export function activeCap(messages:CapMessage[]){const superseded=new Set(messages.flatMap(m=>m.references));return messages.flatMap(m=>m.warning&&!superseded.has(m.key)?[m.warning]:[]);}
export function capCandidates(xml:string,source:WarningSource,now=Date.now()){
 if(!/<(?:rss|feed)(?:\s|>)/i.test(xml))throw Error("Invalid CAP feed");
 const rows=[...xml.matchAll(/<(item|entry)(?:\s[^>]*)?>([\s\S]*?)<\/\1>/gi)];
 return rows.flatMap(([,kind,raw])=>{
 const date=stamp(tag(raw,"pubDate")||tag(raw,"published")||tag(raw,"updated"));if(!Number.isFinite(date)||date>now+120000||date<now-2*86400000)return [];
 let url=tag(raw,"link");if(kind==="entry"){const links=[...raw.matchAll(/<link\b([^>]*?)\/?\s*>/gi)].map(m=>m[1]);const a=links.find(v=>/application\/(?:cap\+xml|xml)/i.test(v))??links.find(v=>/rel=["']alternate["']/i.test(v))??links[0];url=plain(a?.match(/href=["']([^"']+)["']/i)?.[1]??"");}
 const safe=allowedLink(url,source);if(!safe)return [];
 const title=tag(raw,"title");return [{url:safe,date,priority:/cancel|update|all.clear/i.test(title)?3:/emergency|evacuat|civil protection|siren|air[ -]raid|security|tsunami/i.test(title)?2:/severe|extreme|red warning|cyclone|tornado|flash flood|major flood|catastrophic/i.test(title)?1:0}];
 }).sort((a,b)=>b.priority-a.priority||b.date-a.date).slice(0,8);
}
export function parseNws(raw:unknown,source:WarningSource,now=Date.now()):PublicWarning[]{
 const d=raw as {features?:{properties?:Record<string,unknown>}[]};
 if(!Array.isArray(d?.features))throw Error("Invalid NWS response");
 return d.features.flatMap(f=>{const p=f.properties??{};const {id,sent,expires,effective,status,messageType,severity,urgency,certainty,event,category}=p;
 if(typeof id!=="string"||typeof sent!=="string"||typeof expires!=="string"||typeof event!=="string"||status!=="Actual"||!["Alert","Update"].includes(String(messageType))||!severe(String(severity))||!["Immediate","Expected"].includes(String(urgency))||!["Observed","Likely"].includes(String(certainty))||!inEffect(sent,expires,now)||typeof effective!=="string"||!Number.isFinite(stamp(effective))||stamp(effective)>now)return [];
 return [{id,country:"US",source:source.name,url:"https://www.weather.gov/",kind:"official" as const,severity:severity as PublicWarning["severity"],event:civilEvent(event,String(category)),hazard:warningHazard(event,String(category)),expires:iso(expires),issued:iso(sent)}];
 });
}
export function parseGdacs(xml:string,source:WarningSource,now=Date.now()):PublicWarning[]{
 if(!/<rss(?:\s|>)/i.test(xml))throw Error("Invalid GDACS feed");
 return [...xml.matchAll(/<item(?:\s[^>]*)?>([\s\S]*?)<\/item>/gi)].flatMap(([,r])=>{
 const level=tag(r,"gdacs:alertlevel").toLowerCase(),date=tag(r,"pubDate"),event=tag(r,"gdacs:eventtype").toUpperCase(),name=tag(r,"gdacs:country"),url=allowedLink(tag(r,"link"),source);
 if(!["orange","red"].includes(level)||!url||!Number.isFinite(stamp(date))||stamp(date)>now||stamp(date)<now-24*3600000)return [];
 const code=byCode(name),c=code??countries.find(c=>c.name.toLowerCase()===name.toLowerCase());
 const events:Record<string,string>={EQ:"Earthquake",TC:"Tropical cyclone",FL:"Flood",VO:"Volcanic event",WF:"Wildfire",DR:"Drought",TS:"Tsunami"};
 if(!c||!events[event])return [];
 return [{id:url,country:c.code,source:source.name,url,kind:"disaster" as const,severity:(level==="red"?"Extreme":"Severe") as PublicWarning["severity"],event:events[event],hazard:(["TC","FL","DR"].includes(event)?"weather":"disaster") as PublicWarning["hazard"],issued:iso(date),expires:new Date(stamp(date)+24*3600000).toISOString()}];
 });
}
export function uniqueWarnings(items:PublicWarning[],now=Date.now()){
 const seen=new Set<string>();return items.filter(i=>stamp(i.expires)>now&&stamp(i.issued)<=now).sort((a,b)=>Number(b.severity==="Extreme")-Number(a.severity==="Extreme")||b.issued.localeCompare(a.issued)).filter(i=>{const key=i.country+"|"+i.kind+"|"+i.event+"|"+i.source;if(seen.has(key))return false;seen.add(key);return true;});
}

export function groupPublicWarnings(items:PublicWarning[],now=Date.now()){
 const groups=new Map<string,{country:string;weather:PublicWarning[];other:PublicWarning[]}>();
 for(const item of uniqueWarnings(items,now)){
  const group=groups.get(item.country)??{country:item.country,weather:[],other:[]};
  ( (item.hazard??warningHazard(item.event,""))==="weather"?group.weather:group.other).push(item);groups.set(item.country,group);
 }
 const rank=(rows:PublicWarning[])=>rows.some(r=>r.severity==="Extreme")?2:rows.length?1:0;
 return [...groups.values()].sort((a,b)=>rank(b.other)-rank(a.other)||rank(b.weather)-rank(a.weather)||a.country.localeCompare(b.country));
}
