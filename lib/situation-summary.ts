import type {BriefItem} from "./brief.ts";
import {selectGlobalDevelopments} from "./editorial-priority.ts";
import {reportCountries,reportGeography} from "./report-geography.ts";
import type {EconomicResponse} from "./indicators.ts";
export type SituationSummary={text:string;source:string;url:string;date?:string;timestamp?:string;geography?:string;basis:"Reviewed report"|"Dated context"|"Annual data"|"Coverage note"};
const context=(text:string,source:string,url:string,date?:string):SituationSummary=>({text,source,url,date,basis:"Dated context"});
export const conflictContext:Record<string,SituationSummary>={
 "cuba-us":context("On 28 December the US president announced strikes in Cuba and Cuban officials condemned the action. The announced use of force marks significant regional escalation; the damage, civilian consequences and prospect of sustained hostilities remain unverified.","Reuters · 28 Dec","https://www.reuters.com/world/americas/cuban-envoy-spain-condemns-us-strike-says-cuba-will-defend-itself-2026-12-28/","2026-12-28"),
 drc:context("UN reporting describes continuing conflict between Congolese government forces and the AFC/M23 movement, alongside other armed groups. Displacement, food insecurity and pressure on essential services make civilian access to assistance a key concern.","UN OCHA · DRC","https://www.unocha.org/democratic-republic-congo","2026-12-26"),
 "sudan-ethiopia":context("Reuters reported mounting regional tensions as Sudan’s armed forces and RSF fight and Sudan and Ethiopia trade disputed accusations. The reporting does not establish a war between Ethiopia and Sudan.","Reuters · 26 Dec","https://www.reuters.com/world/africa/ethiopia-calls-sudan-border-conflict-alarming-denies-attacks-came-its-territory-2026-12-26/","2026-12-26"),
 yemen:context("Fighting between Yemen’s Houthi movement and Saudi-backed government forces has intensified, including reported Saudi airstrikes. The escalation risks worsening Yemen’s humanitarian crisis and regional tensions.","Reuters · 26 Dec","https://www.reuters.com/world/middle-east/two-women-killed-by-shrapnel-intercepted-houthi-missile-riyadh-region-saudi-2026-12-26/","2026-12-26"),
 sudan:context("The conflict between Sudan’s armed forces and the Rapid Support Forces has driven a severe humanitarian emergency. Displacement and shortages continue to place pressure on civilian services and aid delivery.","UN OCHA · Sudan","https://www.unocha.org/sudan","2026-12-24"),
 myanmar:context("Conflict between Myanmar’s military authorities, resistance groups and ethnic armed organisations remains fragmented. Displacement and constrained humanitarian access are major concerns even as diplomatic efforts continue.","UN OCHA · 2027 humanitarian plan","https://www.unocha.org/publications/report/myanmar/myanmar-humanitarian-needs-and-response-plan-2027","2026-12-26"),
 gaza:context("UN reporting describes continuing humanitarian strain after the October 2025 ceasefire in the Israel–Hamas conflict. Shortages, damaged shelters and constrained access to essential services mean humanitarian conditions remain fragile.","UN OCHA · 17 Dec report","https://www.ochaopt.org/content/humanitarian-situation-report-17-december-2026","2026-12-17"),
 "russia-ukraine":context("Russia’s war against Ukraine has continued to disrupt civilian infrastructure and essential services, according to UN humanitarian reporting. The resulting displacement and energy pressures remain significant for households and regional stability.","UN OCHA · humanitarian update","https://www.unocha.org/news/todays-top-news-haiti-occupied-palestinian-territory-sudan-ukraine-afghanistan-fiji","2026-12-23"),
 "iran-hormuz":context("The United States and Israel confirmed renewed strikes against Iran, and AP reports Iranian retaliation against Israel. Civilian security risks are severe in Iran and Israel; commercial shipping disruption and potential spillover into Gulf countries raise regional energy and essential-service concerns. New attacks on Gulf states and wider infrastructure damage are not established.","Associated Press · renewed hostilities","https://apnews.com/article/3f0e95770678ea3bff06f2b4313c986d","2027-01-02")
};
const countryConflict:Record<string,string>={CU:"cuba-us",CD:"drc",SD:"sudan",ET:"sudan-ethiopia",YE:"yemen",MM:"myanmar",PS:"gaza",IL:"gaza",UA:"russia-ukraine",RU:"russia-ukraine",IR:"iran-hormuz"};
const topicFallback:Record<string,SituationSummary>={
 security:context("Diplomacy, international tensions and strategic conflict reporting inform regional stability. Review dated developments and humanitarian consequences rather than interpreting headlines as verified events.","OIB methodology","/methodology"),
 geopolitical:context("International diplomatic developments and humanitarian pressures can change regional stability without establishing that tensions have escalated or eased. The brief prioritises reviewed developments and separates them from unverified headlines.","UN News","https://news.un.org/en/"),
 military:context("International conflicts and defence policy developments can affect civilian security and regional stability. This monitor focuses on strategic public reporting and historical defence expenditure, not operational tracking.","SIPRI military expenditure","https://www.sipri.org/databases/milex"),
 energy:context("Energy supply, inventories and retail availability affect household costs and essential infrastructure. Published stock and price observations are dated, so a reported disruption does not by itself establish a nationwide shortage.","US EIA","https://www.eia.gov/"),
 cyber:context("Publicly reported cyber incidents can affect service continuity and sensitive information, but an allegation is not proof of compromise. The incident desk distinguishes confirmed consequences from unverified reports.","CISA","https://www.cisa.gov/news-events/cybersecurity-advisories"),
 stability:context("Protests, labour disputes and shortages may indicate pressure on households and essential services. Coverage depends on source availability and cannot establish national stability from an absence of reports.","ILOSTAT","https://ilostat.ilo.org/topics/industrial-relations/"),
 economy:context("Inflation, growth, unemployment and policy rates help assess pressure on households and business activity. The dashboard compares published observations with their actual dates rather than treating annual statistics as current conditions.","World Bank","https://data.worldbank.org/"),
 incidents:context("Documented cyber incidents, shortages and service disruptions can affect businesses and consumers across borders. Consequence ratings distinguish established impact from unverified reports.","OIB methodology","/methodology"),
 global:context("Public reporting covers geopolitical tensions, energy supply, economic conditions and civilian disruption worldwide. Source gaps limit conclusions; the briefing below highlights reviewed developments rather than treating headlines as confirmed events.","OIB methodology","/methodology")
};
function sentence(s:string){return Array.from(new Intl.Segmenter("en",{granularity:"sentence"}).segment(s.trim()))[0]?.segment.trim()??"";}
export function reviewedSummary(items:BriefItem[],now:number):SituationSummary|undefined{
 const sorted=items.filter(i=>i.reviewed&&i.url&&i.summary&&i.why&&Date.parse(i.date)<=now&&Date.parse(i.date)>=now-30*86400000).sort((a,b)=>b.date.localeCompare(a.date));
 const i=sorted[0];if(!i)return;
 return {text:sentence(i.summary)+" "+sentence(i.why),source:i.source,url:i.url,date:i.date.slice(0,10),timestamp:i.date,basis:"Reviewed report",geography:reportGeography(i.countries,i.title)};
}
export function globalDevelopments(items:BriefItem[],now:number):BriefItem[]{return selectGlobalDevelopments(items,now);}
export function topicSummary(topic:string,items:BriefItem[],now:number):SituationSummary{
 const base=conflictContext[topic];
 if(base){
   const recent=reviewedSummary(items.filter(i=>["Geopolitics","Military"].includes(i.topic)),now);
   const geography:Record<string,string>={"cuba-us":"Cuba · United States",drc:"Democratic Republic of the Congo","sudan-ethiopia":"Sudan · Ethiopia",yemen:"Yemen · Saudi Arabia",sudan:"Sudan",myanmar:"Myanmar",gaza:"Palestine · Israel","russia-ukraine":"Russia · Ukraine","iran-hormuz":"Iran · Strait of Hormuz"};
   return recent?.date&&base.date&&(recent.date>base.date||(topic==="cuba-us"&&recent.date===base.date))?recent:{...base,geography:geography[topic]};
 }
 const primary:Record<string,string[]>={security:["Geopolitics","Military","Policy"],geopolitical:["Geopolitics"],military:["Military"],energy:["Energy"],cyber:["Cyber"],stability:["Civil stability"],economy:["Economy"],incidents:["Cyber","Energy","Civil stability"]};
 const relevant=items.filter(i=>!primary[topic]||primary[topic].includes(i.topic));
 const week=relevant.filter(i=>Date.parse(i.date)<=now&&Date.parse(i.date)>=now-7*86400000);
 const places=new Set(week.flatMap(i=>reportCountries(i.countries,i.title)));
 const recent=reviewedSummary(relevant,now);
 const fallback=topicFallback[topic]??topicFallback.global;
 const coverage=week.length?("Connected sources indexed "+week.length+" relevant report"+(week.length===1?"":"s")+(places.size?" mentioning "+places.size+" countr"+(places.size===1?"y":"ies"):"")+" over the past seven days; this is reporting coverage, not an event count."):"No matching primary-topic reports in the past seven days; this reflects coverage, not the absence of events.";
 if(recent)return {...recent,basis:"Coverage note",geography:"Worldwide · "+recent.geography,text:coverage+" "+recent.geography+": "+recent.text};
 return {...fallback,basis:"Coverage note",geography:"Worldwide overview",text:coverage+" "+sentence(fallback.text)};
}
export function countrySummary(code:string,name:string,items:BriefItem[],data:EconomicResponse,now:number):SituationSummary{
 const conflict=countryConflict[code];if(conflict)return topicSummary(conflict,items.filter(i=>i.countries.includes(code)),now);
 const recent=reviewedSummary(items.filter(i=>i.countries.includes(code)),now);if(recent)return recent;
 const latest=(id:string)=>data.series.find(s=>s.id===id)?.points.filter(p=>Number.isFinite(p.value)&&p.year<=new Date(now).getUTCFullYear()).sort((a,b)=>b.year-a.year)[0];
 const growth=latest("NY.GDP.MKTP.KD.ZG"),inflation=latest("FP.CPI.TOTL.ZG"),unemployment=latest("SL.UEM.TOTL.ZS"),population=latest("SP.POP.TOTL");
 const fmt=(v:number)=>new Intl.NumberFormat("en",{maximumFractionDigits:1}).format(v);
 const indicators=[growth? "real GDP growth of "+fmt(growth.value)+"% ("+growth.year+")":null,inflation?"consumer inflation of "+fmt(inflation.value)+"% ("+inflation.year+")":null,unemployment&&!inflation?"unemployment of "+fmt(unemployment.value)+"% ("+unemployment.year+", modelled)":null].filter(Boolean);
 if(indicators.length)return {text:name+"’s latest retained annual data show "+indicators.join(" and ")+". "+(growth&&growth.value<0?"Contraction warrants monitoring of economic recovery, while the figures do not establish present-day crisis conditions.":inflation&&inflation.value>=10?"Elevated inflation in that observation indicates purchasing-power pressure; current conditions require more recent reporting.":"These observations provide economic context, not a live assessment of current stability."),source:"World Bank WDI · retained observations",url:"https://data.worldbank.org/",date:data.retrievedAt.slice(0,10),basis:"Annual data"};
 if(population){const source=data.series.find(s=>s.id==="SP.POP.TOTL");return {text:name+" had a reported population of "+new Intl.NumberFormat("en").format(population.value)+" in "+population.year+". Other recent intelligence is limited; the demographic figure alone cannot establish current conditions.",source:source?.source??"World Bank WDI",url:source?.href??"https://data.worldbank.org/",date:data.retrievedAt.slice(0,10),basis:"Annual data"};}
 return {text:"Available reviewed reporting and retained indicators for "+name+" are limited. This is a coverage gap, not evidence that conditions are normal.",source:"OIB methodology",url:"/methodology",basis:"Coverage note"};
}
