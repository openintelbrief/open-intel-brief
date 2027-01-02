import type {CivilWarningNotice} from "./reviewed-civil-warnings";

const origin="https://www.aljazeera.com";
const index=origin+"/tag/israel-iran-conflict";
const seed=origin+"/news/liveblog/2027/1/2/iran-war-live-us-israel-launch-fresh-air-strikes-as-blasts-rock-iran";
const windowMs=6*60*60*1000;
const authorities=[
 {country:"AE",name:"UAE emergency management authority",place:/\b(?:UAE|United Arab Emirates)\b/i,authority:/\b(?:NCEMA|National Emergency Crisis and Disaster Management Authority)\b/i,event:"Missile-threat public safety warning"},
 {country:"SA",name:"Saudi Civil Defence",place:/\bSaudi(?: Arabia)?\b/i,authority:/\bcivil defen[cs]e\b/i,event:"Civil-defence public safety warning"},
 {country:"IL",name:"Israeli Home Front Command",place:/\bIsrael(?:i)?\b/i,authority:/\bHome Front Command\b/i,event:"Air-raid public safety warning"},
 {country:"BH",name:"Bahrain public safety authorities",place:/\bBahrain(?:i)?\b/i,authority:/\b(?:civil defen[cs]e|interior ministry|ministry of interior)\b/i,event:"Civil-defence public safety warning"},
 {country:"QA",name:"Qatar public safety authorities",place:/\bQatar(?:i)?\b/i,authority:/\b(?:civil defen[cs]e|interior ministry|ministry of interior)\b/i,event:"Civil-defence public safety warning"},
 {country:"KW",name:"Kuwait public safety authorities",place:/\bKuwait(?:i)?\b/i,authority:/\b(?:civil defen[cs]e|interior ministry|ministry of interior)\b/i,event:"Civil-defence public safety warning"},
 {country:"OM",name:"Oman public safety authorities",place:/\bOman(?:i)?\b/i,authority:/\b(?:civil defen[cs]e|civil protection|Royal Oman Police)\b/i,event:"Civil-defence public safety warning"},
 {country:"JO",name:"Jordan public safety authorities",place:/\bJordan(?:ian)?\b/i,authority:/\b(?:civil defen[cs]e|public security directorate)\b/i,event:"Civil-defence public safety warning"},
 {country:"IQ",name:"Iraq civil defence",place:/\bIraq(?:i)?\b/i,authority:/\bcivil defen[cs]e\b/i,event:"Civil-defence public safety warning"},
 {country:"IR",name:"Iran civil defence",place:/\bIran(?:ian)?\b/i,authority:/\b(?:civil defen[cs]e|civil protection)\b/i,event:"Civil-defence public safety warning"}
];
function plain(s:string){return s.replace(/<!--[\s\S]*?-->/g,"").replace(/<[^>]*>/g," ").replace(/&(?:nbsp|#160);/gi," ").replace(/&(?:rsquo|#8217);/gi,"’").replace(/\s+/g," ").trim();}
function blogDate(url:string){const m=url.match(/\/news\/liveblog\/(\d{4})\/(\d{1,2})\/(\d{1,2})\//);return m?Date.UTC(+m[1],+m[2]-1,+m[3]):NaN;}
export function discoverCivilBlogs(html:string,now:number){
 const found=[...html.matchAll(/(?:https:\/\/www\.aljazeera\.com)?(\/(?:amp\/)?news\/liveblog\/\d{4}\/\d{1,2}\/\d{1,2}\/[a-z0-9-]+)/gi)].map(m=>origin+m[1].replace(/^\/amp/,""));
 return [...new Set([...found,seed])].filter(u=>/iran|israel|middle-east|gulf/i.test(u)&&blogDate(u)<=now&&now-blogDate(u)<48*60*60*1000).sort((a,b)=>blogDate(b)-blogDate(a)).slice(0,3);
}
export function parseCivilBlog(html:string,url:string,now:number){
 const parts=html.split(/<div\b[^>]*class=["']card-live["'][^>]*>/i).slice(1);
 const records:CivilWarningNotice[]=[];let parsed=0;
 for(const part of parts){
  const h=part.match(/<h2[^>]*>([\s\S]*?)<\/h2>/i), t=plain(part.slice(0,h?.index??0)).match(/\b(\d{1,2}):(\d{2})\s*GMT\b/i);
  if(!h||!t||+t[1]>23||+t[2]>59)continue;
  const stamp=blogDate(url)+(+t[1]*60+ +t[2])*60000;
  if(!Number.isFinite(stamp)||stamp>now)continue;
  parsed++;
  if(now-stamp>=windowMs)continue;
  const heading=plain(h[1]),body=plain(part.slice((h.index??0)+h[0].length).split(/<div\b[^>]*class=["']liveblog-update-social-share__wrapper/)[0]).slice(0,3500);
  // Never infer warnings from military incidents, predictions, travel advisories or recaps.
  if(/recap|roundup|travel advis|exercise|drill|test alert|false alarm/i.test(heading))continue;
  const matching=authorities.filter(a=>a.place.test(heading)&&a.authority.test(body+" "+heading));
  if(matching.length!==1)continue;
  const a=matching[0],cancelled=/\b(?:all.clear|warning (?:lifted|cancelled|canceled)|alerts? (?:lifted|cancelled|canceled))\b/i.test(heading);
  const issued=/\b(?:issu(?:es|ed|ing)|urg(?:es|ed|ing)|warn(?:s|ed|ing)|orders?|advis(?:es|ed))\b/i.test(heading)&&/\b(?:public|residents|civilians|people|warning|alert|shelter|safe (?:place|space|location)|precautionary directive)\b/i.test(heading)&&/\b(?:issu(?:es|ed|ing)|urg(?:es|ed|ing)|warn(?:s|ed|ing)|orders?|advis(?:es|ed))\b/i.test(body)&&/\b(?:residents|public|civilians|shelter|safe (?:place|space|location)|warning|alert)\b/i.test(body);
  if(!cancelled&&!issued)continue;
  const reportedAt=new Date(stamp).toISOString();
  records.push({id:"aj-"+a.country+"-"+stamp,country:a.country,event:a.event,authority:a.name,source:"Al Jazeera live coverage (automated)",url,reportedAt,reviewedAt:new Date(now).toISOString(),status:cancelled?"cancelled":"source-reported"});
 }
 return {parsed,records};
}
async function html(url:string,signal:AbortSignal){
 const u=new URL(url);if(u.origin!==origin)throw Error("Invalid source");
 const response=await fetch(url,{signal,cache:"no-store",redirect:"error",headers:{Accept:"text/html","User-Agent":"OpenIntelBrief/1.0 (public-source monitoring; contact@openintelbrief.com)"}});
 if(!response.ok||!response.body)throw Error("Unavailable");
 const reader=response.body.getReader();const chunks:Uint8Array[]=[];let size=0;
 while(true){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>3_500_000){await reader.cancel();throw Error("Oversize");}chunks.push(value);}
 return Buffer.concat(chunks).toString("utf8");
}
export async function collectCivilWarnings(){
 const now=Date.now(),checkedAt=new Date(now).toISOString(),signal=AbortSignal.timeout(12000);
 let discoveryOk=false,urls=discoverCivilBlogs("",now);
 try{const page=await html(index,AbortSignal.timeout(4000));urls=discoverCivilBlogs(page,now);discoveryOk=urls.some(url=>page.includes(url.replace(origin,"")));}catch{}
 const results=await Promise.all(urls.map(async url=>{try{return parseCivilBlog(await html(url.replace("/news/liveblog/","/amp/news/liveblog/"),signal),url,now);}catch{return null;}}));
 const readable=results.filter(r=>r!==null&&r.parsed>0);
 return {health:{name:"Al Jazeera liveblog civil-protection reports",url:index,checkedAt,ok:readable.length>0,discoveryOk,blogsChecked:readable.length,blogsAttempted:urls.length},records:readable.flatMap(r=>r?.records??[])};
}
