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
type StrategicSignal={eventId:string;publisher:string;directlyExposedCountries:string[]};
export type AlertEvidence={id:string;domain:Domain;level:Level;countryLevel?:Level;reason:string;date:string;title:string;source:string;url:string;countries:string[];reviewed:boolean;systemicApproved?:boolean;nationalOverride?:4|5;nationalOnly?:boolean;baseline?:boolean;observationPeriod?:string;sourceType?:SourceType;strategicEscalation?:StrategicSignal};
type Rating={id:string;domain:Domain;level:Level;countryLevel?:Level;reason:string;nationalOnly?:boolean;strategicEscalation?:StrategicSignal};
// Explicit editorial assessments of existing reviewed OIB evidence. No headline-keyword scores.
const ratings:Rating[]=[
 // Recent reviewed civil disruption: significant cross-border mobility impacts can
 // support a global elevated watch without implying a worldwide systemic crisis.
 {id:"bd-hasina-return-20261227",domain:"civil",level:3,countryLevel:2,reason:"Reuters corroborated unrest, cancelled domestic rail services and suspended cross-border travel between Bangladesh and India on 28 December. Significant regional mobility disruption supports elevated global monitoring; national scores reflect the limited geographic evidence shared by this report, not a nationwide crisis in both countries."},
 {id:"ss-msf-clinic-suspension-20261229",domain:"civil",level:2,countryLevel:3,reason:"MSF confirmed suspension of two clinics for at least six weeks following security incidents. The resulting local loss of healthcare warrants elevated concern nationally and guarded monitoring globally; no worldwide service disruption is established."},
 {id:"us-cu-civil-aviation-20261228",domain:"civil",level:2,countryLevel:2,reason:"Reuters reported regional commercial flight cancellations and rerouting despite partial regulatory easing. This warrants monitoring of civilian mobility, not an assumption of sustained or widespread breakdown."},
 {id:"il-protests-20261227",domain:"civil",level:3,countryLevel:3,nationalOnly:true,reason:"Existing reviewed OIB reporting attributes repeated large protests and transport disruption to multiple publishers. This supports elevated civil instability concern, not a nationwide systemic breakdown."},
 {id:"lb-ceasefire-escalation-20261227",domain:"geopolitics",level:3,countryLevel:3,nationalOnly:true,reason:"Existing reviewed reporting identifies renewed cross-border strikes and attributed diplomatic condemnation. This supports elevated regional security concern for the two exposed countries, without establishing nationwide systemic disruption."},
 {id:"sd-et-tensions-20261226",domain:"geopolitics",level:3,countryLevel:3,reason:"Reviewed reporting describes regional spillover concerns and disputed allegations, not established Ethiopia–Sudan interstate war."},
 {id:"yemen-saudi-20261226",domain:"geopolitics",level:3,countryLevel:3,reason:"Reviewed reporting describes renewed hostilities and humanitarian pressure with regional consequences."},
 {id:"us-cu-strike-announcement-20261228",domain:"geopolitics",level:3,countryLevel:3,reason:"US and Cuban official statements confirm a material escalation from threatened to announced use of force and diplomatic condemnation. Independent damage assessment, sustained hostilities and nationwide civilian impacts remain unestablished.",strategicEscalation:{eventId:"us-cuba-pressure",publisher:"Reuters",directlyExposedCountries:["CU"]}},
 {id:"us-cuba-tensions-20261224",domain:"geopolitics",level:2,countryLevel:2,reason:"Diplomatic tension and reported speculation require monitoring; no confirmed decision to attack."},
 {id:"us-cu-escalation-reuters-20261226",domain:"geopolitics",level:3,countryLevel:3,reason:"Reviewed evidence of cross-border escalation and Cuban defensive preparations amid existing civilian fuel pressures; no authorised attack established.",strategicEscalation:{eventId:"us-cuba-pressure",publisher:"Reuters",directlyExposedCountries:["CU"]}},
 {id:"us-cu-escalation-afp-20261225",domain:"geopolitics",level:3,countryLevel:3,reason:"Public US and Cuban statements independently reported by AFP reinforce the escalation assessment, not a prediction of attack.",strategicEscalation:{eventId:"us-cuba-pressure",publisher:"AFP",directlyExposedCountries:["CU"]}},
 {id:"us-cu-pressure-20261226",domain:"geopolitics",level:3,countryLevel:3,reason:"AP reports cross-border fuel pressure affecting Cuban civilian supply; escalation is regional rather than evidence of world-wide systemic crisis.",strategicEscalation:{eventId:"us-cuba-pressure",publisher:"Associated Press",directlyExposedCountries:["CU"]}},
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
 // Retain the original first report for dated assessment history even when the live brief is refreshed.
 rows.push({id:"us-cu-strike-initial-20261228",domain:"geopolitics",level:3,countryLevel:3,title:"US president announces military strike in Cuba",reason:"The US president announced a military strike in Havana. This is a material escalation from threats; damage, civilian impacts and sustained hostilities were not independently established.",date:"2026-12-28T07:17:35Z",source:"Reuters · 28 Dec (initial announcement)",url:"https://www.reuters.com/world/americas/trump-says-us-military-launched-precision-strike-against-cuba-2026-12-28/",countries:["CU","US"],reviewed:true,sourceType:"media",strategicEscalation:{eventId:"us-cuba-pressure",publisher:"Reuters",directlyExposedCountries:["CU"]}});
 return [...rows,...nationalCrisisEvidence,...nationalBaselineEvidence()];
}
export const alertWindowDays=14;
export const minimumAlertCoverage=80;
export const strategicWindowDays=7;
export const strategicMediaAdjustment=0.2;
export const strategicPrimaryAdjustment=0.3;
export const strategicAdjustmentCap=0.5;
const day=86400000;
export function alertEvidenceWeight(e:AlertEvidence){return evidenceWeights[e.sourceType??sourceTypeForUrl(e.url)];}
// Only explicit, recent, independently reviewed reports of significant cross-border
// escalation can qualify. Publisher IDs represent the original reporting organisation,
// not syndicated copies; two distinct URLs and organisations are required.
export function strategicEscalations(evidence:AlertEvidence[],now:number,country?:string){
 const groups=new Map<string,AlertEvidence[]>();
 for(const e of evidence){
  const signal=e.strategicEscalation,age=now-Date.parse(e.date);
  if(!signal||!signal.eventId||!signal.publisher.trim()||!e.reviewed||e.baseline||e.nationalOnly||e.domain!=="geopolitics"||e.level<3||new Set(e.countries).size<2||!e.url||!Number.isFinite(age)||age<0||age>strategicWindowDays*day||alertEvidenceWeight(e)<.6)continue;
  if(country&&(!e.countries.includes(country)||!signal.directlyExposedCountries.includes(country)||(e.countryLevel??e.level)<3))continue;
  const group=groups.get(signal.eventId)??[];group.push(e);groups.set(signal.eventId,group);
 }
 return [...groups.entries()].flatMap(([id,group])=>{
  const independent=group.some(a=>group.some(b=>a.url!==b.url&&a.strategicEscalation!.publisher.trim().toLowerCase()!==b.strategicEscalation!.publisher.trim().toLowerCase()));
  if(!independent)return [];
  const primary=group.some(e=>alertEvidenceWeight(e)===1);
  return [{id,adjustment:primary?strategicPrimaryAdjustment:strategicMediaAdjustment,evidence:group}];
 });
}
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
 const baseScore=effective?domains.reduce((sum,d)=>sum+(d.score??0)*d.weight*d.sourceWeight,0)/effective:null;
 const escalations=strategicEscalations(rows,now,country);
 // This is an ordinal editorial adjustment, not a probability or a second domain.
 // Retain base coverage requirements; strategic evidence alone cannot rate the globe.
 const strategicAdjustment=!country&&baseScore!==null&&coverage>=minimumAlertCoverage?Math.min(strategicAdjustmentCap,Math.max(0,3.49-baseScore),escalations.reduce((sum,e)=>sum+e.adjustment,0)):0;
 const nationalEscalationFloor=country&&escalations.length>0?3:0;
 const score=baseScore===null?null:Math.min(5,baseScore+strategicAdjustment);
 const systemicCap=Math.max(3,...rows.filter(e=>!e.baseline&&e.systemicApproved&&alertEvidenceWeight(e)===1).map(e=>country?e.countryLevel??e.level:e.level));
 const override=country?rows.filter(e=>!e.baseline&&e.countries.length===1&&e.systemicApproved&&alertEvidenceWeight(e)===1&&e.nationalOverride&&(e.countryLevel??e.level)>=e.nationalOverride).reduce<number>((n,e)=>Math.max(n,e.nationalOverride??0),0):0;
 const proposed=score===null||(!country&&coverage<minimumAlertCoverage)?null:Math.round(score) as Level;
 const level=proposed===null?null:Math.max(override,nationalEscalationFloor,Math.min(proposed,systemicCap)) as Level;
 // Coverage describes represented domain weights, not statistical probability or source truth.
 // Annual-only evidence cannot turn into a confident acute-crisis assessment.
 const band=(v:number)=>v>=80?"High":v>=50?"Moderate":v>=20?"Low":v>0?"Very low":"Unrated";
 const confidence=level===null?"Unrated · no sufficient eligible evidence":country?(recentCoverage===0?"Very low":band(effectiveRecentCoverage))+" confidence · provisional"+(recentCoverage===0?" · annual baseline only":""):"Provisional · limited reviewed evidence";
 return {asOf:asOf.toISOString(),country:country??null,level,score:proposed!==null&&score!==null?Math.round(score*100)/100:null,baseScore:proposed!==null&&baseScore!==null?Math.round(baseScore*100)/100:null,strategicAdjustment:Math.round(strategicAdjustment*100)/100,strategicEscalations:escalations,nationalEscalationFloor:nationalEscalationFloor||null,coverage,recentCoverage,effectiveCoverage,effectiveRecentCoverage,baselineOnly:coverage>0&&recentCoverage===0,confidence,domains,systemicApproved:systemicCap>=4,override:override||null};
}
export function alertSnapshot(now=Date.now(),country?:string){
 const evidence=getAlertEvidence(),current=calculateAlert(evidence,now,country);
 const history=Array.from({length:14},(_,i)=>calculateAlert(evidence,now-(13-i)*day,country)).map(({asOf,level,coverage})=>({asOf,level,coverage}));
 return {...current,history,previous:history.at(-2)?.level??null};
}
export type AlertSnapshot=ReturnType<typeof alertSnapshot>;
