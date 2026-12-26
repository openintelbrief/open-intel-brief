export const indicators = [
  {id:"NY.GDP.MKTP.CD",name:"GDP",unit:"USD, current prices",format:"usd"},
  {id:"NY.GDP.MKTP.KD.ZG",name:"Real GDP growth",unit:"Annual %",format:"percent"},
  {id:"FP.CPI.TOTL.ZG",name:"Consumer inflation",unit:"Annual %",format:"percent"},
  {id:"SL.UEM.TOTL.ZS",name:"Unemployment",unit:"% of labour force (modelled ILO estimate)",format:"percent"},
  {id:"SP.POP.TOTL",name:"Population",unit:"People",format:"number"}
] as const;
export type Observation={year:number;value:number;status:string};
export type Series={id:string;points:Observation[];state:"available"|"no-data"|"error";snapshot?:string;source?:string;href?:string};
export type EconomicResponse={country:string;retrievedAt:string;series:Series[]};
export function formatValue(value:number,format:string) {
  if(format==="percent") return new Intl.NumberFormat("en",{maximumFractionDigits:2}).format(value)+"%";
  return new Intl.NumberFormat("en",{notation:"compact",maximumFractionDigits:2,...(format==="usd"?{style:"currency",currency:"USD"}:{})}).format(value);
}
export function parseSeries(id:string,payload:unknown):Series {
  if(!Array.isArray(payload)||!Array.isArray(payload[1])) return {id,points:[],state:"error"};
  const points:Observation[]=payload[1].filter((v:unknown):v is Record<string,unknown>=>v!==null&&typeof v==="object").flatMap((v:Record<string,unknown>)=>{
    const year=Number(v.date); const value=v.value;
    return Number.isInteger(year)&&year>=1900&&year<=2100&&typeof value==="number"&&Number.isFinite(value)?[{year,value,status:typeof v.obs_status==="string"?v.obs_status:""}]:[];
  }).sort((a:Observation,b:Observation)=>a.year-b.year);
  return {id,points,state:points.length?"available":"no-data"};
}
