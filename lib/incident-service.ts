import {inflateRawSync} from 'node:zlib';
import {unstable_cache} from 'next/cache';
import {parseGdeltDoc,parseGkg,publishers,metadataReport,mergeReports,type IncidentReport} from './incident-reports';
import {parseMediaGkg} from './media-news';
import {dedupeNews} from './feed-parsers';
import {reviewedIncidents} from './incident-snapshots';
import {feedSources,parseNews} from './feed-parsers';
const gkgRoot='https://data.gdeltproject.org/gdeltv2/';
const maxZip=4_500_000,maxRaw=24_000_000;
export function extractGkg(buf:Buffer,name:string){
 if(buf.length<52||buf.length>maxZip||buf.readUInt32LE(0)!==0x04034b50)throw Error('Invalid GKG archive');
 const end=buf.length-22;if(buf.readUInt32LE(end)!==0x06054b50||buf.readUInt16LE(end+10)!==1)throw Error('Unexpected zip directory');
 const central=buf.readUInt32LE(end+16);if(central+46>end||buf.readUInt32LE(central)!==0x02014b50||buf.readUInt32LE(central+42)!==0)throw Error('Invalid zip directory');
 const compressed=buf.readUInt32LE(central+20),size=buf.readUInt32LE(central+24),nameLen=buf.readUInt16LE(26),start=30+nameLen+buf.readUInt16LE(28);
 if(buf.readUInt16LE(6)&1||buf.readUInt16LE(8)!==8||size>maxRaw||!compressed||start+compressed>central||buf.subarray(30,30+nameLen).toString()!==name)throw Error('Unexpected GKG file');
 const raw=inflateRawSync(buf.subarray(start,start+compressed),{maxOutputLength:maxRaw});if(raw.length!==size)throw Error('Incomplete GKG archive');return raw.toString('utf8');
}
async function boundedResponse(r:Response,limit:number){if(!r.ok||Number(r.headers.get('content-length')??'0')>limit)throw Error('Source unavailable or over limit');const reader=r.body?.getReader();if(!reader)throw Error('No source body');let length=0;const parts:Uint8Array[]=[];while(true){const {done,value}=await reader.read();if(done)break;if(value){length+=value.length;if(length>limit){await reader.cancel();throw Error('Source over limit');}parts.push(value);}}return Buffer.concat(parts,length);}
// Archive URLs are immutable. Cache only compact parsed metadata, not large raw ZIPs.
const fetchGkgArchive=unstable_cache(async(name:string)=>{
 if(!/^\d{14}\.gkg\.csv\.zip$/.test(name))throw Error("Invalid GKG name");
 const response=await fetch(gkgRoot+name,{cache:"no-store",signal:AbortSignal.timeout(9000)});
 const raw=extractGkg(await boundedResponse(response,maxZip),name);
 return {incidents:parseGkg(raw),news:parseMediaGkg(raw)};
},["oib-gkg-archive-meta-v2"],{revalidate:86400});
export const bulkNewsIndex=unstable_cache(async()=>{
 const r=await fetch(gkgRoot+'lastupdate.txt',{cache:'no-store',signal:AbortSignal.timeout(6000)});const manifest=(await boundedResponse(r,20000)).toString('utf8');const m=manifest.match(/\b(\d{14})\.gkg\.csv\.zip\b/);if(!m)throw Error('No current GKG file');
 const d=m[1],latest=Date.parse(d.slice(0,4)+'-'+d.slice(4,6)+'-'+d.slice(6,8)+'T'+d.slice(8,10)+':'+d.slice(10,12)+':'+d.slice(12,14)+'Z');if(!Number.isFinite(latest)||latest>Date.now()+3600000||latest<Date.now()-86400000)throw Error('GKG manifest stale');
 const hour=Math.floor(latest/3600000)*3600000;
 // Two latest batches and four hourly-aligned historical samples, shared across all pages.
 // This is sampled coverage, not a complete archive. Historical batches cache for a day.
 const stamps=[latest,latest-15*60000,...[1,3,6,12].map(h=>hour-h*3600000)];
 const names=[...new Set(stamps)].filter(t=>t<=Date.now()).map(t=>new Date(t).toISOString().replace(/[-:T]/g,'').slice(0,14)+'.gkg.csv.zip');
 const parts=await Promise.allSettled(names.map(name=>fetchGkgArchive(name)));
 const good=parts.flatMap(p=>p.status==="fulfilled"?[p.value]:[]);if(!good.length)throw Error('GKG archives unavailable');return {incidents:good.flatMap(p=>p.incidents),news:dedupeNews(good.flatMap(p=>p.news)).slice(0,250)};
},["oib-shared-gkg-v2"],{revalidate:300});
async function bulkMetadata(){return (await bulkNewsIndex()).incidents;}
async function indexedSearch(){
 const query='(cyberattack OR "cyber attack" OR "data breach" OR ransomware OR "grocery shortage" OR "supermarket shortage" OR "empty shelves" OR "fuel shortage") ('+['reuters.com','apnews.com','bbc.com','dw.com','france24.com','channelnewsasia.com','japantimes.co.jp','thehindu.com','news24.com','cbc.ca','rnz.co.nz','abc.net.au','aljazeera.com','sbs.com.au','news.un.org','straitstimes.com'].map(d=>'domainis:'+d).join(' OR ')+')';
 const url='https://api.gdeltproject.org/api/v2/doc/doc?'+new URLSearchParams({query,mode:'ArtList',format:'json',maxrecords:'250',timespan:'30d',sort:'DateDesc'});
 const r=await fetch(url,{cache:'no-store',signal:AbortSignal.timeout(6500)});return parseGdeltDoc(JSON.parse((await boundedResponse(r,2_000_000)).toString('utf8')));
}
async function officialNews(){
 const selected=feedSources.filter(s=>s.id.startsWith('un'));
 const result=await Promise.allSettled(selected.map(async s=>{const r=await fetch(s.url,{next:{revalidate:900},signal:AbortSignal.timeout(6500),headers:{Accept:'application/rss+xml, application/atom+xml, application/xml, text/xml, */*','User-Agent':'OpenIntelBrief/1.0 (public source reader)'}});return parseNews((await boundedResponse(r,3_000_000)).toString('utf8'),s).flatMap(i=>{const v=metadataReport(i.title,i.url,i.published,'reported');return v?[v]:[];});}));
 const good=result.filter((p):p is PromiseFulfilledResult<IncidentReport[]>=>p.status==='fulfilled');if(!good.length)throw Error('UN News unavailable');return good.flatMap(p=>p.value);
}
export const incidentFeed=unstable_cache(async()=>{
 const tasks=[['GDELT news search',indexedSearch],['GDELT latest news index',bulkMetadata],['UN News public feeds',officialNews]] as const;
 const results=await Promise.all(tasks.map(async ([name,run])=>{try{return {name,ok:true,items:await run()};}catch{return {name,ok:false,items:[] as IncidentReport[]};}}));
 return {items:mergeReports(reviewedIncidents,results.flatMap(r=>r.items)),sources:results.map(({name,ok,items})=>({name,ok,articles:items.length})),checkedAt:new Date().toISOString(),refreshSeconds:900};
},['oib-incident-feed-0.8.0'],{revalidate:900});
