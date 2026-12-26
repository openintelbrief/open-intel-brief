import {countries} from "./countries";
import {fallbackWdi} from "./wdi-fallback";
import {axes,riskAxes,type ComparisonData,type RiskComparisonData} from "./comparison-axes";
import {calculateAlert,getAlertEvidence} from "./alert";
export function comparisonData():ComparisonData{return Object.fromEntries(countries.map(c=>[c.code,axes.map(a=>{const p=fallbackWdi(a.id,c.code)?.points.at(-1);return p&&p.value>=0&&p.value<=100?{year:p.year,value:p.value}:null;})]));}
export function riskComparisonData(now=Date.now()):RiskComparisonData{
 const evidence=getAlertEvidence();
 return Object.fromEntries(countries.map(c=>{const domains=calculateAlert(evidence,now,c.code).domains;
  return [c.code,riskAxes.map(a=>{const d=domains.find(d=>d.id===a.id),e=d?.evidence[0];return d?.score!=null&&e?{value:d.score,baseline:d.baselineOnly,source:e.source,url:e.url,period:e.observationPeriod??e.date.slice(0,10),reason:e.reason}:null;})];
 }));
}
