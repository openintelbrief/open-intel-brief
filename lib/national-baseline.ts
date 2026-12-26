// OIB retained World Bank WDI observations. These are structural signals, not live incidents.
import gdp from "./wdi-cache/NY.GDP.MKTP.KD.ZG.json" with {type:"json"};
import inflation from "./wdi-cache/FP.CPI.TOTL.ZG.json" with {type:"json"};
import unemployment from "./wdi-cache/SL.UEM.TOTL.ZS.json" with {type:"json"};
import electricity from "./wdi-cache/EG.ELC.ACCS.ZS.json" with {type:"json"};
import food from "./wdi-cache/SN.ITK.MSFI.ZS.json" with {type:"json"};
import energyImports from "./wdi-cache/EG.IMP.CONS.ZS.json" with {type:"json"};
import politicalStability from "./wgi-stability.json" with {type:"json"};
import {ituCyberTiers,ituTierSource} from "./itu-cyber-tiers.ts";
import {countries} from "./countries.ts";
import type {AlertEvidence} from "./alert.ts";
const snapshot="2026-12-26T00:00:00Z";
type BaselineLevel=1|2|3;
type Rule={id:string;title:string;domain:AlertEvidence["domain"];data:Record<string,number[][]>;score:(value:number)=>BaselineLevel;valid:(value:number)=>boolean;criteria:string};
const percent=(v:number)=>v>=0&&v<=100;
const finite=(v:number)=>Number.isFinite(v);
const rules:Rule[]=[
 {id:"EG.IMP.CONS.ZS",title:"Net energy import exposure",domain:"energy",data:energyImports,valid:finite,score:v=>v>=60?2:1,criteria:"2 if net energy imports are 60% or more of energy use; otherwise 1 for lower exposure only. Negative values are net exports. Not reserve adequacy or current supply."},
 {id:"NY.GDP.MKTP.KD.ZG",title:"Real GDP growth",domain:"economy",data:gdp,valid:finite,score:v=>v<=-5?3:v<0?2:1,criteria:"3 at −5% or lower; 2 below 0%; otherwise 1."},
 {id:"FP.CPI.TOTL.ZG",title:"Consumer inflation",domain:"economy",data:inflation,valid:finite,score:v=>v>=20||v<=-5?3:v>=5||v<0?2:1,criteria:"3 at 20% or higher or −5% or lower; 2 at 5% or higher or below 0%; otherwise 1."},
 {id:"SL.UEM.TOTL.ZS",title:"Unemployment (modelled ILO estimate)",domain:"economy",data:unemployment,valid:percent,score:v=>v>=20?3:v>=8?2:1,criteria:"3 at 20% or higher; 2 at 8% or higher; otherwise 1."},
 {id:"EG.ELC.ACCS.ZS",title:"Electricity access",domain:"infrastructure",data:electricity,valid:percent,score:v=>v<60?3:v<90?2:1,criteria:"3 below 60%; 2 below 90%; otherwise 1. Access, not a live outage measure."},
 {id:"SN.ITK.MSFI.ZS",title:"Moderate or severe food insecurity",domain:"infrastructure",data:food,valid:percent,score:v=>v>=40?3:v>=15?2:1,criteria:"3 at 40% or higher; 2 at 15% or higher; otherwise 1. Structural food access, not current stockouts or a protest count."},
];
const stabilityCriteria="Median of at least two 2023–2025 WGI political stability scores: 3 below 40, 2 below 65, otherwise 1. Perception-based estimate of historical stability, not a protest count or forecast.";
const cyberCriteria="ITU GCI 2024 preparedness tier: tiers 1–2 map to 1, tier 3 maps to 2, tiers 4–5 map to 3. Not incident frequency; no acute crisis conclusion.";
export const nationalBaselineRules=[...rules.map(({title,criteria})=>({title,criteria})),{title:"World Bank WGI political stability",criteria:stabilityCriteria},{title:"ITU cybersecurity preparedness",criteria:cyberCriteria}];
export function nationalBaselineEvidence():AlertEvidence[]{
 return [...countries.flatMap(c=>rules.flatMap(rule=>{
  const point=(rule.data[c.code]??[]).filter(([year,value])=>Number.isInteger(year)&&year>=2024&&year<=2026&&rule.valid(value)).sort((a,b)=>b[0]-a[0])[0];
  if(!point)return [];
  const [year,value]=point,level=rule.score(value);
  return [{id:"wdi-"+rule.id+"-"+c.code,domain:rule.domain,level,countryLevel:level,reason:"Annual observed value "+new Intl.NumberFormat("en",{maximumFractionDigits:2}).format(value)+"% ("+year+"). OIB structural baseline rule: "+rule.criteria+" Not a current crisis report.",date:snapshot,observationPeriod:String(year),baseline:true,title:rule.title+" · "+year,source:"World Bank WDI · retained snapshot",url:"https://data.worldbank.org/indicator/"+rule.id+"?locations="+c.code,countries:[c.code],reviewed:true}];
 })),...countries.flatMap(c=>{
  const points=((politicalStability as Record<string,number[][]>)[c.code]??[]).filter(([y,v])=>y>=2023&&y<=2025&&percent(v)).sort((a,b)=>a[0]-b[0]);
  const results:AlertEvidence[]=[];
  if(points.length>=2){const values=points.map(p=>p[1]).sort((a,b)=>a-b),mid=Math.floor(values.length/2),median=values.length%2?values[mid]:(values[mid-1]+values[mid])/2;const level:BaselineLevel=median<40?3:median<65?2:1;
   results.push({id:"wgi-pv-"+c.code,domain:"civil",level,countryLevel:level,reason:"WGI political stability median "+median.toFixed(1)+"/100 ("+points[0][0]+"–"+points.at(-1)![0]+"). "+stabilityCriteria,date:snapshot,observationPeriod:String(points.at(-1)![0]),baseline:true,reviewed:true,title:"Historical political stability · "+points[0][0]+"–"+points.at(-1)![0],source:"World Bank WGI · 2026 update",sourceType:"official",url:"https://www.worldbank.org/en/publication/worldwide-governance-indicators",countries:[c.code]});}
  const tier=ituCyberTiers[c.code];if(tier){const level:BaselineLevel=tier<=2?1:tier===3?2:3;results.push({id:"itu-gci-"+c.code,domain:"cyber",level,countryLevel:level,reason:"ITU GCI tier "+tier+" (2024). "+cyberCriteria,date:snapshot,observationPeriod:"2024",baseline:true,reviewed:true,title:"National cybersecurity preparedness · 2024",source:"ITU Global Cybersecurity Index 2024",sourceType:"official",url:ituTierSource,countries:[c.code]});}
  return results;
 })];
}
