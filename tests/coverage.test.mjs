import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {parseBis,parseEurostatStocks,parseUkFuel,bisCsvFromZip} from '../lib/coverage-parsers.ts';
import {overlayLive} from '../lib/fuel-parsers.ts';
const now=new Date('2026-12-26T00:00:00Z');
test('BIS bulk table preserves zero and negative rates, actual dates and latest per month',()=>{
 const csv='FREQ,REF_AREA,TITLE,2026-10-01,2026-10-30,2026-11-03,2026-12-17,2026-12-31\nD,AU,"quoted, title",3,4,NaN,4.85,99\nD,CH,Swiss,-0.25,0,,0,99\nM,AU,monthly,1,1,1,1,1';
 const data=parseBis(csv,now);assert.deepEqual(data.AU,[{period:'2026-10-30',value:4},{period:'2026-12-17',value:4.85}]);assert.equal(data.CH[0].value,0);assert.throws(()=>bisCsvFromZip(Buffer.from('bad archive')));assert.throws(()=>parseBis('invalid',now));
});
test('Eurostat uses days equivalent, rather than tonnes or other countries, and preserves missing values',()=>{
 const dim=index=>({category:{index}});const d={class:'dataset',source:'ESTAT',id:['freq','stk_flow','unit','geo','time'],size:[1,1,2,2,3],dimension:{freq:dim({M:0}),stk_flow:dim({STK_EUE_DIR:0}),unit:dim({NR:0,THS_T:1}),geo:dim({DE:0,FR:1}),time:dim({'2026-09':0,'2026-10':1,'2026-11':2})},value:{0:95,2:0,3:112,6:4000,9:5000}};
 const x=parseEurostatStocks(d,now);assert.deepEqual(x.DE,[{period:'2026-09',value:95},{period:'2026-11',value:0}]);assert.equal(x.FR[0].value,112);assert.throws(()=>parseEurostatStocks({...d,source:'other'},now));
});
test('UK pump prices use the correct fields and pence per litre',()=>{
 const csv='Date,ULSP (Ultra low sulphur unleaded petrol) Pump price in pence/litre,ULSD (Ultra low sulphur diesel) Pump price in pence/litre\n21/12/2026,148.3,181.7\n28/12/2026,100,110';const x=parseUkFuel(csv,now);assert.equal(x.petrol[0].value,148.3);assert.equal(x.diesel[0].value,181.7);assert.equal(x.petrol.length,1);assert.throws(()=>parseUkFuel('Date,Foo,Bar',now));
});
test('official fallback observations retain country, date and valid numerical values',()=>{
 const d=JSON.parse(fs.readFileSync(new URL('../lib/coverage-snapshots.json',import.meta.url),'utf8'));assert.equal(d.retrieved,'2026-12-26');assert.ok(Object.keys(d.bis).length>=35);assert.ok(Object.keys(d.eurostat).length>=25);assert.equal(d.bis.US.at(-1).value,4.125);assert.equal(d.eurostat.DE.at(-1).value,95.503);for(const table of [d.bis,d.eurostat])for(const series of Object.values(table))for(const p of series)assert.ok(Number.isFinite(p.value));
});
test('incompatible observations never merge and error state is visible without fallback',()=>{
 const old={id:'reserves',title:'Old',unit:'tonnes',points:[{period:'2025',value:300}],state:'reported'};const newer={...old,title:'EU emergency stocks',unit:'days',points:[{period:'2026-09',value:95}]};assert.deepEqual(overlayLive([old],[newer])[0].points,newer.points);assert.equal(overlayLive([{...old,points:[],state:'unavailable'}],[{...newer,points:[],state:'error'}])[0].state,'error');
});
