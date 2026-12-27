export const axes=[
 {id:"IT.NET.USER.ZS",label:"Internet use",unit:"% population"},
 {id:"EG.ELC.ACCS.ZS",label:"Electricity access",unit:"% population"},
 {id:"SL.UEM.TOTL.ZS",label:"Unemployment",unit:"% labour force"},
 {id:"SN.ITK.MSFI.ZS",label:"Food insecurity",unit:"% population"},
 {id:"MS.MIL.XPND.GD.ZS",label:"Defence spending",unit:"% GDP"}
] as const;
export const riskAxes=[
 {id:"geopolitics",label:"Geopolitics",unit:"Alert level / 5"},
 {id:"energy",label:"Energy",unit:"Alert level / 5"},
 {id:"economy",label:"Economy",unit:"Alert level / 5"},
 {id:"cyber",label:"Cybersecurity",unit:"Alert level / 5"},
 {id:"civil",label:"Civil stability",unit:"Alert level / 5"},
 {id:"infrastructure",label:"Infrastructure",unit:"Alert level / 5"}
] as const;
export type ComparisonData=Record<string,({year:number;value:number}|null)[]>;
export type RiskPoint={value:number;baseline:boolean;source:string;url:string;period:string;reason:string};
export type RiskComparisonData=Record<string,(RiskPoint|null)[]>;


// The comparison chart and country header share the identical selected-domain evidence.
type RiskDomain={id:string;score:number|null;baselineOnly:boolean;evidence:{source:string;url:string;date:string;observationPeriod?:string;reason:string}[]};
export function riskPointsFromDomains(domains:readonly RiskDomain[]):(RiskPoint|null)[]{
 return riskAxes.map(a=>{
  const domain=domains.find(d=>d.id===a.id),e=domain?.evidence[0];
  return domain?.score!=null&&domain.score>=1&&domain.score<=5&&e?{value:domain.score,baseline:domain.baselineOnly,source:e.source,url:e.url,period:e.observationPeriod??e.date.slice(0,10),reason:e.reason}:null;
 });
}
