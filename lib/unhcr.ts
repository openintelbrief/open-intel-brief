import type {IntelMetric,Point} from "./intel";
export function parseRefugees(payload:unknown,origin:string):Point[]{
 if(!payload||typeof payload!=="object")throw Error("UNHCR malformed");
 const d=payload as {maxPages?:number;items?:unknown[]};if(d.maxPages!==1||!Array.isArray(d.items)||!d.items.length)throw Error("UNHCR incomplete");
 const seen=new Set<string>(),totals=new Map<number,number>();
 for(const raw of d.items){
  if(!raw||typeof raw!=="object")throw Error("UNHCR malformed row");
  const v=raw as Record<string,unknown>;const yr=Number(v.year),dest=v.coa_iso,amount=typeof v.refugees==="string"&&/^\d+$/.test(v.refugees)?Number(v.refugees):v.refugees;
  if(v.coo_iso!==origin||!Number.isInteger(yr)||yr<2020||yr>new Date().getUTCFullYear()||typeof dest!=="string"||!/^[A-Z]{3}$/.test(dest)||typeof amount!=="number"||!Number.isInteger(amount)||amount<0)throw Error("UNHCR ambiguous row");
  const key=yr+":"+dest;if(seen.has(key))throw Error("UNHCR duplicate destination");seen.add(key);totals.set(yr,(totals.get(yr)??0)+amount);
 }
 return [...totals].sort(([a],[b])=>a-b).map(([year,value])=>({period:String(year),value}));
}
export async function refugeeMetric(code:string):Promise<IntelMetric[]>{
 if(code!=="UA"&&code!=="RU")return [];
 const origin=code==="UA"?"UKR":"RUS";
 const base:IntelMetric={id:"refugees-origin",title:"Refugees by country of origin",domain:"military",unit:"people",source:"UNHCR Refugee Data Finder",href:"https://www.unhcr.org/refugee-statistics/",note:"Sum of the UNHCR published refugee category across reporting destinations, by reference year. Excludes other population categories, including internal displacement; latest year may be preliminary.",points:[],state:"error",mode:"automatic"};
 try{const r=await fetch("https://api.unhcr.org/population/v1/population/?yearFrom=2020&yearTo="+new Date().getUTCFullYear()+"&coo="+origin+"&coa_all=true&limit=10000",{next:{revalidate:3600},signal:AbortSignal.timeout(9000)});if(!r.ok)throw Error();return [{...base,points:parseRefugees(await r.json(),origin),state:"reported"}];}catch{return [base];}
}
