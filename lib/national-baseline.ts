// OIB retained World Bank WDI observations. These are structural signals, not live incidents.
import gdp from "./wdi-cache/NY.GDP.MKTP.KD.ZG.json" with {type:"json"};
import inflation from "./wdi-cache/FP.CPI.TOTL.ZG.json" with {type:"json"};
import unemployment from "./wdi-cache/SL.UEM.TOTL.ZS.json" with {type:"json"};
import electricity from "./wdi-cache/EG.ELC.ACCS.ZS.json" with {type:"json"};
import food from "./wdi-cache/SN.ITK.MSFI.ZS.json" with {type:"json"};
import {countries} from "./countries.ts";
import type {AlertEvidence} from "./alert.ts";
const snapshot="2026-12-26T00:00:00Z";
type BaselineLevel=1|2|3;
type Rule={id:string;title:string;domain:AlertEvidence["domain"];data:Record<string,number[][]>;score:(value:number)=>BaselineLevel;valid:(value:number)=>boolean;criteria:string};
const percent=(v:number)=>v>=0&&v<=100;
const finite=(v:number)=>Number.isFinite(v);
const rules:Rule[]=[
 {id:"NY.GDP.MKTP.KD.ZG",title:"Real GDP growth",domain:"economy",data:gdp,valid:finite,score:v=>v<=-5?3:v<0?2:1,criteria:"3 at −5% or lower; 2 below 0%; otherwise 1."},
 {id:"FP.CPI.TOTL.ZG",title:"Consumer inflation",domain:"economy",data:inflation,valid:finite,score:v=>v>=20||v<=-5?3:v>=5||v<0?2:1,criteria:"3 at 20% or higher or −5% or lower; 2 at 5% or higher or below 0%; otherwise 1."},
 {id:"SL.UEM.TOTL.ZS",title:"Unemployment (modelled ILO estimate)",domain:"economy",data:unemployment,valid:percent,score:v=>v>=20?3:v>=8?2:1,criteria:"3 at 20% or higher; 2 at 8% or higher; otherwise 1."},
 {id:"EG.ELC.ACCS.ZS",title:"Electricity access",domain:"infrastructure",data:electricity,valid:percent,score:v=>v<60?3:v<90?2:1,criteria:"3 below 60%; 2 below 90%; otherwise 1. Access, not a live outage measure."},
 {id:"SN.ITK.MSFI.ZS",title:"Moderate or severe food insecurity",domain:"civil",data:food,valid:percent,score:v=>v>=40?3:v>=15?2:1,criteria:"3 at 40% or higher; 2 at 15% or higher; otherwise 1. Structural food security, not a protest count."},
];
export const nationalBaselineRules=rules.map(({title,criteria})=>({title,criteria}));
export function nationalBaselineEvidence():AlertEvidence[]{
 return countries.flatMap(c=>rules.flatMap(rule=>{
  const point=(rule.data[c.code]??[]).filter(([year,value])=>Number.isInteger(year)&&year>=2024&&year<=2026&&rule.valid(value)).sort((a,b)=>b[0]-a[0])[0];
  if(!point)return [];
  const [year,value]=point,level=rule.score(value);
  return [{id:"wdi-"+rule.id+"-"+c.code,domain:rule.domain,level,countryLevel:level,reason:"Annual observed value "+new Intl.NumberFormat("en",{maximumFractionDigits:2}).format(value)+"% ("+year+"). OIB structural baseline rule: "+rule.criteria+" Not a current crisis report.",date:snapshot,observationPeriod:String(year),baseline:true,title:rule.title+" · "+year,source:"World Bank WDI · retained snapshot",url:"https://data.worldbank.org/indicator/"+rule.id+"?locations="+c.code,countries:[c.code],reviewed:true}];
 }));
}
