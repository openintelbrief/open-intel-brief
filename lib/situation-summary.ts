import type {BriefItem} from "./brief.ts";
import type {EconomicResponse} from "./indicators.ts";
export type SituationSummary={text:string;source:string;url:string;date?:string;basis:"Reviewed report"|"Dated context"|"Annual data"|"Coverage note"};
const context=(text:string,source:string,url:string,date?:string):SituationSummary=>({text,source,url,date,basis:"Dated context"});
export const conflictContext:Record<string,SituationSummary>={
 drc:context("UN reporting describes continuing conflict between Congolese government forces and the AFC/M23 movement, alongside other armed groups. Displacement, food insecurity and pressure on essential services make civilian access to assistance a key concern.","UN OCHA · DRC","https://www.unocha.org/democratic-republic-congo","2026-12-26"),
 sudan:context("The conflict between Sudan’s armed forces and the Rapid Support Forces has driven a severe humanitarian emergency. Displacement and shortages continue to place pressure on civilian services and aid delivery.","UN OCHA · Sudan","https://www.unocha.org/sudan","2026-12-24"),
 myanmar:context("Conflict between Myanmar’s military authorities, resistance groups and ethnic armed organisations remains fragmented. Displacement and constrained humanitarian access are major concerns even as diplomatic efforts continue.","UN OCHA · 2027 humanitarian plan","https://www.unocha.org/publications/report/myanmar/myanmar-humanitarian-needs-and-response-plan-2027","2026-12-26"),
 gaza:context("UN reporting describes continuing humanitarian strain after the October 2025 ceasefire in the Israel–Hamas conflict. Shortages, damaged shelters and constrained access to essential services mean humanitarian conditions remain fragile.","UN OCHA · 17 Dec report","https://www.ochaopt.org/content/humanitarian-situation-report-17-december-2026","2026-12-17"),
 "russia-ukraine":context("Russia’s war against Ukraine has continued to disrupt civilian infrastructure and essential services, according to UN humanitarian reporting. The resulting displacement and energy pressures remain significant for households and regional stability.","UN OCHA · humanitarian update","https://www.unocha.org/news/todays-top-news-haiti-occupied-palestinian-territory-sudan-ukraine-afghanistan-fiji","2026-12-23"),
 "iran-hormuz":context("The Strait of Hormuz is a major global energy chokepoint, making geopolitical tension involving Iran significant for international supply and prices. Existing regional pipeline alternatives offer only partial substitution; actual throughput requires dated evidence.","US EIA · maritime chokepoints","https://www.eia.gov/international/content/analysis/special_topics/World_Oil_Transit_Chokepoints/","2026-12-26")
};
const countryConflict:Record<string,string>={CD:"drc",SD:"sudan",MM:"myanmar",PS:"gaza",IL:"gaza",UA:"russia-ukraine",RU:"russia-ukraine",IR:"iran-hormuz"};
const topicFallback:Record<string,SituationSummary>={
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
 return {text:sentence(i.summary)+" "+sentence(i.why),source:i.source,url:i.url,date:i.date.slice(0,10),basis:"Reviewed report"};
}
export function topicSummary(topic:string,items:BriefItem[],now:number):SituationSummary{
 return conflictContext[topic]??reviewedSummary(items,now)??topicFallback[topic]??topicFallback.global;
}
export function countrySummary(code:string,name:string,items:BriefItem[],data:EconomicResponse,now:number):SituationSummary{
 const conflict=countryConflict[code];if(conflict)return conflictContext[conflict];
 const recent=reviewedSummary(items.filter(i=>i.countries.includes(code)),now);if(recent)return recent;
 const latest=(id:string)=>data.series.find(s=>s.id===id)?.points.filter(p=>Number.isFinite(p.value)&&p.year<=new Date(now).getUTCFullYear()).sort((a,b)=>b.year-a.year)[0];
 const growth=latest("NY.GDP.MKTP.KD.ZG"),inflation=latest("FP.CPI.TOTL.ZG"),unemployment=latest("SL.UEM.TOTL.ZS"),population=latest("SP.POP.TOTL");
 const fmt=(v:number)=>new Intl.NumberFormat("en",{maximumFractionDigits:1}).format(v);
 const indicators=[growth? "real GDP growth of "+fmt(growth.value)+"% ("+growth.year+")":null,inflation?"consumer inflation of "+fmt(inflation.value)+"% ("+inflation.year+")":null,unemployment&&!inflation?"unemployment of "+fmt(unemployment.value)+"% ("+unemployment.year+", modelled)":null].filter(Boolean);
 if(indicators.length)return {text:name+"’s latest retained annual data show "+indicators.join(" and ")+". "+(growth&&growth.value<0?"Contraction warrants monitoring of economic recovery, while the figures do not establish present-day crisis conditions.":inflation&&inflation.value>=10?"Elevated inflation in that observation indicates purchasing-power pressure; current conditions require more recent reporting.":"These observations provide economic context, not a live assessment of current stability."),source:"World Bank WDI · retained observations",url:"https://data.worldbank.org/",date:data.retrievedAt.slice(0,10),basis:"Annual data"};
 if(population){const source=data.series.find(s=>s.id==="SP.POP.TOTL");return {text:name+" had a reported population of "+new Intl.NumberFormat("en").format(population.value)+" in "+population.year+". Other recent intelligence is limited; the demographic figure alone cannot establish current conditions.",source:source?.source??"World Bank WDI",url:source?.href??"https://data.worldbank.org/",date:data.retrievedAt.slice(0,10),basis:"Annual data"};}
 return {text:"Available reviewed reporting and retained indicators for "+name+" are limited. This is a coverage gap, not evidence that conditions are normal.",source:"OIB methodology",url:"/methodology",basis:"Coverage note"};
}
