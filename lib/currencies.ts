import type {Series,Observation} from "./indicators";
export const currencies=[
 {id:"USD",label:"US dollar",country:"US"},{id:"AUD",label:"Australian dollar",country:"AU"},
 {id:"EUR",label:"Euro",country:"DE"},{id:"GBP",label:"British pound",country:"GB"},
 {id:"CAD",label:"Canadian dollar",country:"CA"},{id:"NZD",label:"New Zealand dollar",country:"NZ"},
 {id:"JPY",label:"Japanese yen",country:"JP"},{id:"CHF",label:"Swiss franc",country:"CH"},
 {id:"CNY",label:"Chinese yuan",country:"CN"},{id:"INR",label:"Indian rupee",country:"IN"},
 {id:"KRW",label:"South Korean won",country:"KR"},{id:"SGD",label:"Singapore dollar",country:"SG"}
] as const;
export type Currency=typeof currencies[number]["id"];
export const currencyByCode=(code:string)=>currencies.find(c=>c.id===code.toUpperCase());
export function convertAnnual(series:Series,rates:Observation[]):Series{
 const byYear=new Map(rates.filter(r=>r.value>0&&Number.isFinite(r.value)&&r.status!=="F").map(r=>[r.year,r.value]));
 const points=series.points.flatMap(p=>{const rate=byYear.get(p.year);return rate===undefined?[]:[{...p,value:p.value*rate}];});
 return {...series,points,state:points.length?"available":series.state==="error"?"error":"no-data"};
}
export const moneyCompact=(value:number,currency:Currency)=>currency+" "+new Intl.NumberFormat("en",{notation:"compact",maximumFractionDigits:2}).format(value);
