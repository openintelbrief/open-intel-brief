import {editorialBriefs,fromReports} from "./brief.ts";
import {reviewedIncidents} from "./incident-snapshots.ts";
export const alertDomains=[
 {id:"geopolitics",label:"Geopolitical & military tensions",weight:30},
 {id:"energy",label:"Energy security",weight:20},
 {id:"economy",label:"Economic stability",weight:15},
 {id:"cyber",label:"Cybersecurity",weight:15},
 {id:"civil",label:"Civil instability",weight:10},
 {id:"infrastructure",label:"Critical infrastructure & supply chains",weight:10},
] as const;
import {alertLevels} from "./alert-levels.ts";
export {alertLevels} from "./alert-levels.ts";
type Domain=typeof alertDomains[number]["id"];
type Level=typeof alertLevels[number]["level"];
export type AlertEvidence={id:string;domain:Domain;level:Level;countryLevel?:Level;reason:string;date:string;title:string;source:string;url:string;countries:string[];reviewed:boolean;systemicApproved?:boolean};
type Rating={id:string;domain:Domain;level:Level;countryLevel?:Level;reason:string};
// Explicit editorial assessments of existing reviewed OIB evidence. No headline-keyword scores.
const ratings:Rating[]=[
 {id:"sudan-aid-20261224",domain:"geopolitics",level:3,countryLevel:3,reason:"Documented humanitarian pressure from regional conflict; not evidence of a global systemic emergency."},
 {id:"drc-aid-20261224",domain:"geopolitics",level:3,countryLevel:3,reason:"Conflict-related civilian displacement and essential service needs remain significant."},
 {id:"mm-cn-diplomacy-20261226",domain:"geopolitics",level:2,reason:"Diplomatic developments warrant monitoring; no settlement or escalation established."},
 {id:"gaza-aid-20261203",domain:"geopolitics",level:3,reason:"Dated humanitarian service and shelter pressures."},
 {id:"ru-energy-20261225",domain:"energy",level:2,reason:"Domestic refinery supply measures; distribution normalisation not established."},
 {id:"iran-oil-20261224",domain:"energy",level:2,reason:"Price stabilisation amid ongoing supply sensitivity; throughput not established."},
 {id:"au-fuel-20261218",domain:"energy",level:2,reason:"Reported station stockouts increased, without evidence of a nationwide outage."},
 {id:"us-cn-trade-20261224",domain:"economy",level:2,reason:"Trade truce reduces immediate tariff uncertainty but export controls remain a risk."},
 {id:"au-nz-woolworths-20261221",domain:"infrastructure",level:2,countryLevel:3,reason:"Cross-border grocery and digital delivery disruption; stores remained open."},
];
export function getAlertEvidence():AlertEvidence[]{
 const b=[...editorialBriefs,...fromReports(reviewedIncidents)];
 const rows=ratings.flatMap(r=>{const i=b.find(i=>i.id===r.id&&i.reviewed);return i?[{...r,title:i.title,date:i.date,source:i.source,url:i.url,countries:i.countries,reviewed:true}]:[];});
 // Published cyber consequence ratings are organisation-level, not systemic national/global ratings.
 // Explicitly reviewed, established impacts may contribute at most level 2 globally / 3 locally.
 for(const r of reviewedIncidents){
  if(r.mode!=="reviewed"||!r.topics.includes("cyber")||r.status==="under-investigation"||r.status==="indexed"||r.severity==="unrated"||!r.sources[0])continue;
  const local:Level=r.severity==="high"||r.severity==="critical"?3:2;
  rows.push({id:r.id,domain:"cyber",level:2,countryLevel:local,reason:r.reason,date:r.date,title:r.name,source:r.sources[0].name,url:r.sources[0].url,countries:r.countries,reviewed:true});
 }
 return rows;
}
export const alertWindowDays=14;
export const minimumAlertCoverage=80;
const day=86400000;
export function calculateAlert(evidence:AlertEvidence[],now:number,country?:string){
 const rows=evidence.filter(e=>e.reviewed&&e.url&&Number.isFinite(Date.parse(e.date))&&Date.parse(e.date)<=now&&Date.parse(e.date)>=now-alertWindowDays*day&&(!country||e.countries.includes(country)));
 const domains=alertDomains.map(d=>{
  const matched=rows.filter(e=>e.domain===d.id).sort((a,b)=>(country?(b.countryLevel??b.level)-(a.countryLevel??a.level):b.level-a.level)||b.date.localeCompare(a.date));
  const best=matched[0];
  return {...d,score:best?(country?best.countryLevel??best.level:best.level):null,evidence:matched};
 });
 const coverage=domains.reduce((sum,d)=>sum+(d.score===null?0:d.weight),0);
 const score=coverage?domains.reduce((sum,d)=>sum+(d.score??0)*d.weight,0)/coverage:null;
 const systemicCap=Math.max(3,...rows.filter(e=>e.systemicApproved).map(e=>country?e.countryLevel??e.level:e.level));
 // Insufficient coverage is never scored normal; levels 4/5 require a documented systemic assessment.
 const proposed=score===null||coverage<minimumAlertCoverage?null:Math.round(score) as Level;
 const level=proposed===null?null:Math.min(proposed,systemicCap) as Level;
 return {asOf:new Date(now).toISOString(),country:country??null,level,score:coverage>=minimumAlertCoverage&&score!==null?Math.round(score*100)/100:null,coverage,domains,confidence:level===null?"Insufficient coverage":"Provisional · limited reviewed evidence",systemicApproved:systemicCap>=4};
}
export function alertSnapshot(now=Date.now(),country?:string){
 const evidence=getAlertEvidence(),current=calculateAlert(evidence,now,country);
 const history=Array.from({length:14},(_,i)=>calculateAlert(evidence,now-(13-i)*day,country)).map(({asOf,level,coverage})=>({asOf,level,coverage}));
 return {...current,history,previous:history.at(-2)?.level??null};
}
export type AlertSnapshot=ReturnType<typeof alertSnapshot>;
