import {parseAustralianFuel,parseEia,eiaStocks,eiaPrice} from "./fuel-parsers";
import {parseUkFuel} from "./coverage-parsers";
import type {IntelMetric} from "./intel";
async function get(url:string){const r=await fetch(url,{next:{revalidate:3600},signal:AbortSignal.timeout(8000),headers:{"User-Agent":"OpenIntelBrief/1.0 (public data reader)"}});if(!r.ok)throw Error("Source unavailable");const html=await r.text();if(html.length>2_000_000)throw Error("Source changed");return html;}
const ukPage="https://www.gov.uk/government/statistics/weekly-road-fuel-prices";
async function ukFuel():Promise<IntelMetric[]>{
 const html=await get(ukPage);const links=[...html.matchAll(/href="(https:\/\/assets\.publishing\.service\.gov\.uk\/media\/[a-f0-9]+\/[^"<>]+\.csv)"/gi)].map(m=>m[1]);
 const csv=links.find(u=>/CSV__2018/i.test(u));if(!csv)throw Error("UK CSV link unavailable");const {petrol,diesel}=parseUkFuel(await get(csv));
 return [{id:"retail",title:"UK weekly unleaded petrol price",points:petrol},{id:"diesel-retail",title:"UK weekly diesel price",points:diesel}].map(m=>({...m,domain:"energy",unit:"GBP pence/litre",source:"UK DESNZ",href:ukPage,note:"Weekly UK average pump prices, including duties and taxes.",state:"reported",mode:"automatic"}));
}
export async function automaticFuel(code:string):Promise<{metrics:IntelMetric[];failed:string[]}>{
 const tasks=code==="AU"?[{source:"Australian Government Fuel Plan",run:async()=>parseAustralianFuel(await get("https://fuelplan.gov.au/fuel-statistics"))}]:code==="US"?[{source:"EIA petroleum stocks",run:async()=>[parseEia(await get(eiaStocks),"stocks")]},{source:"EIA retail gasoline",run:async()=>[parseEia(await get(eiaPrice),"price")]}]:code==="GB"?[{source:"UK DESNZ weekly fuel prices",run:ukFuel}]:[];
 const results=await Promise.all(tasks.map(async t=>{try{return {metrics:await t.run(),failed:[]};}catch{return {metrics:[],failed:[t.source]};}}));
 return {metrics:results.flatMap(r=>r.metrics),failed:results.flatMap(r=>r.failed)};
}
