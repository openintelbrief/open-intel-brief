import {countries} from "./countries.ts";
import {calculateAlert,getAlertEvidence} from "./alert.ts";
export type CountryAlertSummary={level:number|null;coverage:number;strongest:number|null;domain:string|null;confidence:string;baselineOnly:boolean;recentCoverage:number;effectiveRecentCoverage:number};
export function countryAlertSummary(data:ReturnType<typeof calculateAlert>):CountryAlertSummary{
 const ranked=data.domains.filter(d=>d.score!==null).sort((a,b)=>(b.score??0)-(a.score??0)||b.weight-a.weight);
 return {level:data.level,coverage:data.coverage,strongest:ranked[0]?.score??null,domain:ranked[0]?.label??null,confidence:data.confidence,baselineOnly:data.baselineOnly,recentCoverage:data.recentCoverage,effectiveRecentCoverage:data.effectiveRecentCoverage};
}
export function countryAlertDirectory(now=Date.now()){
 const evidence=getAlertEvidence();
 return Object.fromEntries(countries.map(c=>[c.code,countryAlertSummary(calculateAlert(evidence,now,c.code))]));
}
