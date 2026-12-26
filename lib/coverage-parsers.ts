import {inflateRawSync} from 'node:zlib';
import type {Point} from './intel';
// Fixed-name, single-member BIS bulk archive. Refuse encrypted, oversized or unexpected files.
export function bisCsvFromZip(buf:Buffer):string{
 if(buf.length<30||buf.length>2_000_000||buf.readUInt32LE(0)!==0x04034b50)throw Error('Invalid BIS archive');
 const end=buf.length-22;if(buf.readUInt32LE(end)!==0x06054b50||buf.readUInt16LE(end+10)!==1)throw Error('Unexpected BIS zip directory');
 const central=buf.readUInt32LE(end+16);if(central+46>end||buf.readUInt32LE(central)!==0x02014b50||buf.readUInt32LE(central+42)!==0)throw Error('Invalid BIS zip directory');
 const flags=buf.readUInt16LE(6),method=buf.readUInt16LE(8),compressed=buf.readUInt32LE(central+20),size=buf.readUInt32LE(central+24),nameLen=buf.readUInt16LE(26),extra=buf.readUInt16LE(28),start=30+nameLen+extra;
 if(flags&1||method!==8||size>20_000_000||!compressed||start+compressed>central||buf.subarray(30,30+nameLen).toString()!=='WS_CBPOL_csv_col.csv')throw Error('Unexpected BIS archive');
 const bytes=inflateRawSync(buf.subarray(start,start+compressed),{maxOutputLength:20_000_000});if(bytes.length!==size)throw Error('Truncated BIS archive');return bytes.toString('utf8');
}
export function csvRows(csv:string):string[][]{
 const rows:string[][]=[];let row:string[]=[],field='',quoted=false;
 for(let i=0;i<csv.length;i++){const c=csv[i];if(c==='"'){if(quoted&&csv[i+1]==='"'){field+='"';i++;}else quoted=!quoted;}else if(!quoted&&(c===','||c==='\n')){row.push(field);field='';if(c==='\n'){rows.push(row);row=[];}}else if(c!=='\r'||quoted)field+=c;}
 if(quoted)throw Error('Malformed CSV');if(field||row.length){row.push(field);rows.push(row);}return rows;
}
export function parseBis(csv:string,now=new Date()):Record<string,Point[]>{
 const [headers,...rows]=csvRows(csv.replace(/^\uFEFF/,''));if(!headers)throw Error('Empty BIS data');const f=headers.indexOf('FREQ'),area=headers.indexOf('REF_AREA');if(f<0||area<0)throw Error('BIS dimensions changed');
 const today=now.toISOString().slice(0,10),cutoff=String(now.getUTCFullYear()-3)+'-01-01';
 const columns=headers.flatMap((h,i)=>/^\d{4}-\d{2}-\d{2}$/.test(h)&&h>=cutoff&&h<=today?[{h,i}]:[]);if(!columns.length)throw Error('BIS daily data missing');
 const result:Record<string,Point[]>={};
 for(const row of rows){if(row[f]!=='D')continue;const code=row[area];if(!/^[A-Z]{2}$/.test(code))continue;if(result[code])throw Error('Duplicate BIS area');const months=new Map<string,Point>();for(const {h,i} of columns){const raw=row[i]?.trim();if(!raw||!/^[-+]?\d+(?:\.\d+)?$/.test(raw))continue;const value=Number(raw);if(!Number.isFinite(value))continue;const key=h.slice(0,7),old=months.get(key);if(!old||h>old.period)months.set(key,{period:h,value});}result[code]=[...months.values()].sort((a,b)=>a.period.localeCompare(b.period));}
 if(!Object.keys(result).length)throw Error('BIS data absent');return result;
}
type Dim={category:{index:Record<string,number>}};
export function parseEurostatStocks(raw:unknown,now=new Date()):Record<string,Point[]>{
 const d=raw as {class?:string;source?:string;id?:string[];size?:number[];dimension?:Record<string,Dim>;value?:Record<string,unknown>};
 if(!d||d.class!=='dataset'||d.source!=='ESTAT'||!Array.isArray(d.id)||!Array.isArray(d.size)||d.id.length!==5||d.size.length!==5||!d.dimension||!d.value||!['freq','stk_flow','unit','geo','time'].every(k=>d.id!.includes(k)))throw Error('Unexpected Eurostat dataset');
 const idx=(key:string)=>d.dimension![key]?.category?.index;const freq=idx('freq'),flow=idx('stk_flow'),unit=idx('unit'),geo=idx('geo'),time=idx('time');
 if(!freq||!flow||!unit||!geo||!time||!Number.isInteger(freq.M)||!Number.isInteger(flow.STK_EUE_DIR)||!Number.isInteger(unit.NR)||d.size.some(n=>!Number.isInteger(n)||n<1||n>1000))throw Error('Eurostat dimensions changed');
 const latest=now.toISOString().slice(0,7),out:Record<string,Point[]>={};
 for(const [country,g] of Object.entries(geo)){const points:Point[]=[];for(const [period,t] of Object.entries(time)){if(!/^\d{4}-(0[1-9]|1[0-2])$/.test(period)||period>latest)continue;const coords:Record<string,number>={freq:freq.M,stk_flow:flow.STK_EUE_DIR,unit:unit.NR,geo:g,time:t};let offset=0;for(let i=0;i<d.id.length;i++){const k=coords[d.id[i]];if(!Number.isInteger(k)||k<0||k>=d.size[i])throw Error('Invalid Eurostat index');offset=offset*d.size[i]+k;}const value=d.value[offset];if(typeof value==='number'&&Number.isFinite(value)&&value>=0)points.push({period,value});}out[country]=points.sort((a,b)=>a.period.localeCompare(b.period));}
 return out;
}
export function parseUkFuel(csv:string,now=new Date()):{petrol:Point[];diesel:Point[]}{
 const [header,...rows]=csvRows(csv.replace(/^\uFEFF/,''));if(!header||header[0]!=='Date'||header[1]!=='ULSP (Ultra low sulphur unleaded petrol) Pump price in pence/litre'||header[2]!=='ULSD (Ultra low sulphur diesel) Pump price in pence/litre')throw Error('UK fuel columns changed');
 const petrol:Point[]=[],diesel:Point[]=[];const seen=new Set<string>();for(const row of rows){const m=row[0]?.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);if(!m)continue;const period=m[3]+'-'+m[2]+'-'+m[1];if(period>now.toISOString().slice(0,10)||!Number.isFinite(Date.parse(period))||seen.has(period))continue;seen.add(period);for(const [i,out] of [[1,petrol],[2,diesel]] as const){const raw=row[i]?.trim();if(raw&&/^\d+(?:\.\d+)?$/.test(raw)){const value=Number(raw);if(value>=0&&value<1000)out.push({period,value});}}}if(!petrol.length||!diesel.length)throw Error('UK fuel observations missing');return {petrol:petrol.sort((a,b)=>a.period.localeCompare(b.period)).slice(-104),diesel:diesel.sort((a,b)=>a.period.localeCompare(b.period)).slice(-104)};
}
