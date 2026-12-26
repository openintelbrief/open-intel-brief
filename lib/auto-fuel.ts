import {parseAustralianFuel,parseEia,eiaStocks,eiaPrice} from "./fuel-parsers";
import type {IntelMetric} from "./intel";
async function get(url:string){const r=await fetch(url,{next:{revalidate:3600},signal:AbortSignal.timeout(8000),headers:{"User-Agent":"OpenIntelBrief/1.0 (public data reader)"}});if(!r.ok)throw Error("Source unavailable");const html=await r.text();if(html.length>2_000_000)throw Error("Source changed");return html;}
export async function automaticFuel(code:string):Promise<{metrics:IntelMetric[];failed:string[]}>{
 const tasks=code==="AU"?[{source:"Australian Government Fuel Plan",run:async()=>parseAustralianFuel(await get("https://fuelplan.gov.au/fuel-statistics"))}]:code==="US"?[{source:"EIA petroleum stocks",run:async()=>[parseEia(await get(eiaStocks),"stocks")]},{source:"EIA retail gasoline",run:async()=>[parseEia(await get(eiaPrice),"price")]}]:[];
 const results=await Promise.all(tasks.map(async t=>{try{return {metrics:await t.run(),failed:[]};}catch{return {metrics:[],failed:[t.source]};}}));
 return {metrics:results.flatMap(r=>r.metrics),failed:results.flatMap(r=>r.failed)};
}
