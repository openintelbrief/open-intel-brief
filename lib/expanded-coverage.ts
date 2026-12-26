import {bisCsvFromZip,parseBis,parseEurostatStocks} from './coverage-parsers';
import snapshot from './coverage-snapshots.json';
import type {IntelMetric,Point} from './intel';
const eurozone=new Set('AT BE BG HR CY EE FI FR DE GR IE IT LV LT LU MT NL PT SK SI ES'.split(' '));
const nationalPolicy=new Set('AU US GB AT BE HR CY EE FI FR DE GR IE IT LV LT LU MT NL PT SK SI ES'.split(' '));
const bisUrl='https://data.bis.org/static/bulk/WS_CBPOL_csv_col.zip';
const euroUrl='https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/nrg_stk_oem?freq=M&stk_flow=STK_EUE_DIR&lang=en&lastTimePeriod=24';
type Table=Record<string,Point[]>;
const bisFallback:Table=snapshot.bis,euroFallback:Table=snapshot.eurostat;
let bisCache:{until:number;value:Promise<Table>}|undefined,euroCache:{until:number;value:Promise<Table>}|undefined;
async function getBis(){const r=await fetch(bisUrl,{next:{revalidate:21600},signal:AbortSignal.timeout(10000)});if(!r.ok)throw Error('BIS unavailable');return parseBis(bisCsvFromZip(Buffer.from(await r.arrayBuffer())));}
async function getEuro(){const r=await fetch(euroUrl,{next:{revalidate:3600},signal:AbortSignal.timeout(9000),headers:{Accept:'application/json'}});if(!r.ok)throw Error('Eurostat unavailable');return parseEurostatStocks(await r.json());}
function cached(kind:'bis'|'euro'){
 const old=kind==='bis'?bisCache:euroCache;if(old&&old.until>Date.now())return old.value;
 const entry={until:Date.now()+3600000,value:kind==='bis'?getBis():getEuro()};if(kind==='bis')bisCache=entry;else euroCache=entry;
 entry.value.catch(()=>{entry.until=Date.now()+60000;});return entry.value;
}
export async function expandedCoverage(code:string):Promise<{metrics:IntelMetric[];failed:string[]}>{
 const region=eurozone.has(code)?'XM':code,geo=code==='GR'?'EL':code==='GB'?'UK':code;
 const tasks:{name:string;kind:'bis'|'euro';key:string;fallback:Table;base:Omit<IntelMetric,'points'|'state'|'mode'>}[]=[];
 if(region in bisFallback)tasks.push({name:'BIS policy rates',kind:'bis',key:region,fallback:bisFallback,base:{id:nationalPolicy.has(code)?'policy-bis':'policy',title:region==='XM'?'Euro-area policy rate (BIS)':'Central bank policy rate (BIS)',domain:'economy',unit:'% per year',source:'Bank for International Settlements',href:'https://data.bis.org/topics/CBPOL/BIS%2CWS_CBPOL%2C1.0/D.'+region,note:'BIS-selected main policy instrument; for target bands often the midpoint. Last published daily value in each month, with the latest published date; may differ from a national decision or other rate.'}});
 if(geo in euroFallback)tasks.push({name:'Eurostat emergency oil stocks',kind:'euro',key:geo,fallback:euroFallback,base:{id:'reserves',title:'Emergency oil stocks (EU reporting)',domain:'energy',unit:'days equivalent',source:'Eurostat · nrg_stk_oem',href:'https://ec.europa.eu/eurostat/databrowser/view/nrg_stk_oem/default/table?lang=en',note:'Monthly emergency stocks counted under the EU directive, measured in days of net imports or inland consumption. Not live depletion estimates or solely government-owned stocks.'}});
 const results=await Promise.all(tasks.map(async t=>{let points:Point[]=[],mode:IntelMetric['mode']='automatic',failed=false;try{points=(await cached(t.kind))[t.key]??[];if(!points.length)throw Error('No observations');}catch{points=t.fallback[t.key]??[];mode='snapshot';failed=true;}return {metric:{...t.base,points,mode,state:points.length?'reported':'error',note:t.base.note+(failed?' Cached dated observations retrieved '+snapshot.retrieved+'; automatic source unavailable.':'')} as IntelMetric,failed:failed?[t.name]:[]};}));
 return {metrics:results.map(x=>x.metric),failed:results.flatMap(x=>x.failed)};
}
