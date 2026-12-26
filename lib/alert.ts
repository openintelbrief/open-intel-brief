import {sourceTypeForUrl,evidenceWeights,type SourceType} from "./source-types.ts";
import {editorialBriefs,fromReports} from "./brief.ts";
import {nationalCrisisEvidence} from "./national-crises.ts";
import {nationalBaselineEvidence} from "./national-baseline.ts";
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
export type AlertEvidence={id:string;domain:Domain;level:Level;countryLevel?:Level;reason:string;date:string;title:string;source:string;url:string;countries:string[];reviewed:boolean;systemicApproved?:boolean;nationalOverride?:4|5;nationalOnly?:boolean;baseline?:boolean;observationPeriod?:string;sourceType?:SourceType};
type Rating={id:string;domain:Domain;level:Level;countryLevel?:Level;reason:string};
// Explicit editorial assessments of existing reviewed OIB evidence. No headline-keyword scores.
const ratings:Rating[]=[
 {id:"sd-et-tensions-20261226",domain:"geopolitics",level:3,countryLevel:3,reason:"Reviewed reporting describes regional spillover concerns and disputed allegations, not established Ethiopia–Sudan interstate war."},
 {id:"yemen-saudi-20261226",domain:"geopolitics",level:3,countryLevel:3,reason:"Reviewed reporting describes renewed hostilities and humanitarian pressure with regional consequences."},
 {id:"us-cuba-tensions-20261224",domain:"geopolitics",level:2,countryLevel:2,reason:"Diplomatic tension and reported speculation require monitoring; no confirmed decision to attack."},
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
 const rows=ratings.flatMap(r=>{const i=b.find(i=>i.id===r.id&&i.reviewed);return i?[{...r,title:i.title,date:i.date,source:i.source,url:i.url,countries:i.countries,reviewed:true,...(i.id==="us-cuba-tensions-20261224"?{sourceType:"media" as const}:{})}]:[];});
 // Published cyber consequence ratings are organisation-level, not systemic national/global ratings.
 // Explicitly reviewed, established impacts may contribute at most level 2 globally / 3 locally.
 for(const r of reviewedIncidents){
  if(r.mode!=="reviewed"||!r.topics.includes("cyber")||r.status==="under-investigation"||r.status==="indexed"||r.severity==="unrated"||!r.sources[0])continue;
  const local:Level=r.severity==="high"||r.severity==="critical"?3:2;
  rows.push({id:r.id,domain:"cyber",level:2,countryLevel:local,reason:r.reason,date:r.date,title:r.name,source:r.sources[0].name,url:r.sources[0].url,countries:r.countries,reviewed:true});
 }
 return [...rows,...nationalCrisisEvidence,...nationalBaselineEvidence()];
}
export const alertWindowDays=14;
export const minimumAlertCoverage=80;
const day=86400000;
export function alertEvidenceWeight(e:AlertEvidence){return evidenceWeights[e.sourceType??sourceTypeForUrl(e.url)];}
export function calculateAlert(evidence:AlertEvidence[],now:number,country?:string){
 const asOf=new Date(now);
 const rows=evidence.filter(e=>{
  if(!e.reviewed||!e.url||!Number.isFinite(Date.parse(e.date))||Date.parse(e.date)>now||(country&&!e.countries.includes(country)))return false;
  if(e.nationalOnly&&!country)return false;
  if(e.baseline){const year=Number(e.observationPeriod),maxAge=e.id.startsWith("itu-gci-")?4:e.id.startsWith("wdi-")||e.id.startsWith("wgi-pv-")?3:2;return !!country&&Number.isInteger(year)&&year>=asOf.getUTCFullYear()-maxAge&&year<=asOf.getUTCFullYear();}
  return Date.parse(e.date)>=now-alertWindowDays*day;
 });
 const domains=alertDomains.map(d=>{
  const matched=rows.filter(e=>e.domain===d.id).sort((a,b)=>Number(!!a.baseline)-Number(!!b.baseline)||(country?(b.countryLevel??b.level)-(a.countryLevel??a.level):b.level-a.level)||alertEvidenceWeight(b)-alertEvidenceWeight(a)||b.date.localeCompare(a.date));
  const best=matched[0];
  return {...d,score:best?(country?best.countryLevel??best.level:best.level):null,evidence:matched,baselineOnly:!!best?.baseline,sourceWeight:best?alertEvidenceWeight(best):0,sourceType:best?(best.sourceType??sourceTypeForUrl(best.url)):null};
 });
 const coverage=domains.reduce((sum,d)=>sum+(d.score===null?0:d.weight),0);
 const recentCoverage=domains.reduce((sum,d)=>sum+(d.score===null||d.baselineOnly?0:d.weight),0);
 const effective=domains.reduce((sum,d)=>sum+d.weight*d.sourceWeight,0);
 const effectiveRecent=domains.reduce((sum,d)=>sum+(d.baselineOnly?0:d.weight*d.sourceWeight),0);
 const effectiveCoverage=Math.round(effective*10)/10,effectiveRecentCoverage=Math.round(effectiveRecent*10)/10;
 const score=effective?domains.reduce((sum,d)=>sum+(d.score??0)*d.weight*d.sourceWeight,0)/effective:null;
 const systemicCap=Math.max(3,...rows.filter(e=>!e.baseline&&e.systemicApproved&&alertEvidenceWeight(e)===1).map(e=>country?e.countryLevel??e.level:e.level));
 const override=country?rows.filter(e=>!e.baseline&&e.countries.length===1&&e.systemicApproved&&alertEvidenceWeight(e)===1&&e.nationalOverride&&(e.countryLevel??e.level)>=e.nationalOverride).reduce<number>((n,e)=>Math.max(n,e.nationalOverride??0),0):0;
 const proposed=score===null||(!country&&coverage<minimumAlertCoverage)?null:Math.round(score) as Level;
 const level=proposed===null?null:Math.max(override,Math.min(proposed,systemicCap)) as Level;
 // Coverage describes represented domain weights, not statistical probability or source truth.
 // Annual-only evidence cannot turn into a confident acute-crisis assessment.
 const band=(v:number)=>v>=80?"High":v>=50?"Moderate":v>=20?"Low":v>0?"Very low":"Unrated";
 const confidence=level===null?"Unrated · no sufficient eligible evidence":country?(recentCoverage===0?"Very low":band(effectiveRecentCoverage))+" confidence · provisional"+(recentCoverage===0?" · annual baseline only":""):"Provisional · limited reviewed evidence";
 return {asOf:asOf.toISOString(),country:country??null,level,score:proposed!==null&&score!==null?Math.round(score*100)/100:null,coverage,recentCoverage,effectiveCoverage,effectiveRecentCoverage,baselineOnly:coverage>0&&recentCoverage===0,confidence,domains,systemicApproved:systemicCap>=4,override:override||null};
}
export function alertSnapshot(now=Date.now(),country?:string){
 const evidence=getAlertEvidence(),current=calculateAlert(evidence,now,country);
 const history=Array.from({length:14},(_,i)=>calculateAlert(evidence,now-(13-i)*day,country)).map(({asOf,level,coverage})=>({asOf,level,coverage}));
 return {...current,history,previous:history.at(-2)?.level??null};
}
export type AlertSnapshot=ReturnType<typeof alertSnapshot>;
