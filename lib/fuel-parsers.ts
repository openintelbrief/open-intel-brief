import type {IntelMetric,Point} from "./intel";
import {plain} from "./feed-parsers.ts";
const au="https://fuelplan.gov.au/fuel-statistics";
export const eiaStocks="https://www.eia.gov/dnav/pet/pet_stoc_wstk_dcu_nus_w.htm";
export const eiaPrice="https://www.eia.gov/dnav/pet/pet_pri_gnd_a_epmr_pte_dpgal_w.htm";
const tableRows=(html:string)=>[...html.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)].map(m=>[...m[1].matchAll(/<t[dh]\b[^>]*>([\s\S]*?)<\/t[dh]>/gi)].map(x=>plain(x[1])));
const iso=(s:string)=>{
 const d=s.match(/\b(\d{1,2})\s+([A-Za-z]+)\s+(20\d{2})\b/);
 if(!d)throw Error("Published date missing");
 const v=Date.parse(d[0]+" UTC");if(!Number.isFinite(v)||v>Date.now()+86400000)throw Error("Invalid source date");return new Date(v).toISOString().slice(0,10);
};
const amount=(s:string|undefined)=>{const m=s?.match(/^\$?([0-9][0-9,]*(?:\.\d+)?)(?:\s|$)/);if(!m)throw Error("Invalid fuel value");const v=Number(m[1].replace(/,/g,""));if(!Number.isFinite(v)||v<0)throw Error("Invalid fuel value");return v;};
const metric=(id:string,title:string,unit:string,source:string,href:string,note:string,points:Point[]):IntelMetric=>({id,title,unit,source,href,note,points,domain:"energy",state:"reported",mode:"automatic"});
export function parseAustralianFuel(html:string):IntelMetric[]{
 const tables=[...html.matchAll(/<table\b[^>]*>([\s\S]*?)<\/table>/gi)].map(m=>tableRows(m[1]));
 const out:IntelMetric[]=[];
 for(const t of tables){
  const header=t[0]??[];
  if(header[0]?.startsWith("Days of fuel reserves held under MSO")){
   const period=iso(header[1]??"");
   for(const [fuel,id] of [["Petrol","reserves"],["Diesel","diesel-reserve"],["Jet fuel","jet-reserve"]]){
    const row=t.find(c=>c[0]===fuel);const value=amount(row?.[1]);if(value>365)throw Error("Implausible coverage");
    out.push(metric(id,fuel+" MSO reserve coverage","days at normal consumption","Australian Government Fuel Plan",au,"Published Minimum Stockholding Obligation stock coverage; includes qualifying stocks on water, not a forecast of time to depletion.",[{period,value}]));
   }
  }
  if(header[0]?.startsWith("Retail prices")&&header[1]==="Petrol"&&header[2]==="Diesel"){
   const period=iso(header[0]);const row=t.find(c=>c[0]?.startsWith("5 largest cities"));
   const petrol=amount(row?.[1]),diesel=amount(row?.[2]);if(petrol>20||diesel>20)throw Error("Unexpected retail units");
   out.push(metric("retail","Retail petrol – five largest cities","AUD cents/litre","Australian Government Fuel Plan / ACCC",au,"Five-city published average, not a national live price.",[{period,value:Math.round(petrol*100)}]));
   out.push(metric("diesel-retail","Retail diesel – five largest cities","AUD/litre","Australian Government Fuel Plan / ACCC",au,"Five-city published average, not a national live price.",[{period,value:diesel}]));
  }
  if(header[1]?.startsWith("Unleaded only out")&&header[2]?.startsWith("Diesel only out")&&header[3]?.startsWith("Both diesel and petrol out")){
   const row=t.find(c=>/^Australia\s*\(/.test(c[0]??""));
   const totalSites=Number(row?.[0].match(/\(([\d,]+) sites\)/)?.[1].replace(/,/g,""));const a=amount(row?.[1]),b=amount(row?.[2]),c=amount(row?.[3]);if(!totalSites||a+b+c>totalSites||![a,b,c].every(Number.isInteger))throw Error("Unexpected stockout table");
   const date=plain(html.match(/Number of service stations out of stock of fuel[\s\S]{0,300}?<\/p>/i)?.[0]??"");
   const period=iso(date);
   out.push(metric("stations","Service stations with fuel stockouts","sites","Australian Government Fuel Plan",au,"Sum of the publisher’s mutually exclusive categories: "+a+" unleaded only, "+b+" diesel only, "+c+" both; "+totalSites.toLocaleString("en-AU")+" reporting sites.",[{period,value:a+b+c}]));
   out.push(metric("stations-both","Service stations out of both petrol & diesel","sites","Australian Government Fuel Plan",au,"All types of both fuels unavailable; subset of total fuel stockouts.",[{period,value:c}]));
  }
 }
 if(out.length!==7)throw Error("Fuel source structure changed");
 return out;
}
export function parseEia(html:string,kind:"stocks"|"price"):IntelMetric{
 const dates=[...html.matchAll(/<th\b[^>]*class=["']Series5["'][^>]*>(\d{2})\/(\d{2})\/(\d{2})<\/th>/gi)].map(m=>"20"+m[3]+"-"+m[1]+"-"+m[2]);
 const series=kind==="stocks"?"WCSSTUS1":"EMM_EPMR_PTE_NUS_DPG";
 const block=html.split(/<tr\b[^>]*class=["']DataRow["'][^>]*>/i).find(s=>s.includes("s="+series+"&f=W"));
 if(!block||!dates.length||dates.length>20)throw Error("EIA series missing");
 const vals=[...block.matchAll(/<td\b[^>]*class=["'](?:DataB|Current2)["'][^>]*>([\s\S]*?)<\/td>/gi)].map(m=>amount(plain(m[1])));
 if(vals.length!==dates.length||dates.some((d,i)=>!Number.isFinite(Date.parse(d))||Date.parse(d)>Date.now()+86400000||(i>0&&d<=dates[i-1])))throw Error("EIA series changed");
 return metric(kind==="stocks"?"reserves":"retail",kind==="stocks"?"Strategic Petroleum Reserve":"Regular gasoline retail price",kind==="stocks"?"million barrels of crude oil":"USD/gallon","U.S. EIA",kind==="stocks"?eiaStocks:eiaPrice,kind==="stocks"?"Weekly ending stocks. Excludes commercial crude inventories.":"National weekly average including taxes.",dates.map((period,i)=>({period,value:vals[i]/(kind==="stocks"?1000:1)})));
}
export function overlayLive(base:IntelMetric[], live:IntelMetric[]){
 const output=[...base];
 for(const m of live){const i=output.findIndex(v=>v.id===m.id);if(i<0){output.push(m);continue;}const old=output[i];if(m.state!=="reported"||!m.points.length){if(!old.points.length)output[i]=m;continue;}
  if(!old.points.length||old.unit!==m.unit||old.title!==m.title){output[i]=m;continue;}
  const oldLatest=old.points.at(-1)?.period,newLatest=m.points.at(-1)?.period;
  if(oldLatest&&newLatest&&/^\d{4}-\d{2}-\d{2}$/.test(oldLatest)&&newLatest<oldLatest)continue;
  const history=new Map(old.points.map(p=>[p.period,p]));for(const p of m.points)history.set(p.period,p);
  // Preserve older dated snapshot only where it precedes current data; never duplicate observations.
  const points=[...history.values()].sort((a,b)=>{const x=Date.parse(a.period),y=Date.parse(b.period);return Number.isFinite(x)&&Number.isFinite(y)?x-y:Number.isFinite(x)?1:Number.isFinite(y)?-1:0;});
  output[i]={...m,points};
 }
 return output;
}
