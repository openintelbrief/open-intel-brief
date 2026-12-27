import {unstable_cache} from "next/cache";
import {currentRegionalReports,parseMaradAdvisories,regionalSeed,maradIndex,referencedMaritimeRegions,type RegionalMaritimeReport} from "./maritime-regions";
import {publisher,gdeltDate} from "./incident-reports";
import {plain,suitableHeadline} from "./feed-parsers";
import {sourceTypeForUrl} from "./source-types";
const queries=[
 '("Strait of Hormuz" OR "Red Sea" OR "Gulf of Aden" OR "Indian Ocean") (shipping OR freight OR trade OR insurance)',
 '("South China Sea" OR "Taiwan Strait" OR "Singapore Strait" OR "Strait of Malacca") (shipping OR trade OR maritime security)',
 '("Baltic Sea" OR "Black Sea" OR Caribbean OR "Gulf of Guinea" OR "Panama Canal") (shipping OR freight OR insurance OR trade)'
];
const indexes=queries.map(query=>"https://api.gdeltproject.org/api/v2/doc/doc?"+new URLSearchParams({query:query+" sourcelang:english",mode:"ArtList",format:"json",maxrecords:"100",timespan:"28d",sort:"DateDesc"}));
async function get(url:string){
 const response=await fetch(url,{signal:AbortSignal.timeout(7000),next:{revalidate:86400,tags:["oib-nav-policy-v1"]}});
 if(!response.ok)throw Error("Source unavailable");
 const body=await response.text();if(body.length>2_000_000)throw Error("Response too large");return body;
}
function parseRegionIndex(raw:unknown):RegionalMaritimeReport[]{
 const a=raw as {articles?:unknown[]};if(!a||!Array.isArray(a.articles))throw Error("No articles");
 const out:RegionalMaritimeReport[]=[];
 for(const v of a.articles.slice(0,100)){
  if(!v||typeof v!=="object")continue;const r=v as Record<string,unknown>;
  if(typeof r.title!=="string"||typeof r.url!=="string")continue;
  const title=plain(r.title),p=publisher(r.url),date=gdeltDate(r.seendate);
  // Commercial trade and policy leads only. Reject military and vessel-sighting language before geography mapping.
  if(!p||sourceTypeForUrl(p.url)!=="media"||!date||!suitableHeadline(title)||! /\b(?:commercial shipping|shipping|freight|trade|insurance|sanctions|piracy|maritime security|navigation rights)\b/i.test(title)||/\b(?:military|naval|navy|coast guard|deplo\w*|spotted|sighting\w*|warship\w*|(?:aircraft )?carrier\w*|frigate\w*|destroyer\w*|submarine\w*|vessel\w*|ship movements?|arriv\w*|depart\w*|patrol\w*|exercise\w*|drill\w*|operat\w*|coordinate\w*|position\w*|route\w*|intercept\w*)\b/i.test(title))continue;
  for(const region of referencedMaritimeRegions(title))out.push({id:p.url,region,title:"Commercial maritime security or trade reporting · "+region,date,source:p.name,url:p.url,kind:"indexed"});
 }
 return currentRegionalReports(out,Date.now());
}
export const regionalMaritimeFeed=unstable_cache(async()=>{
 const [advisories,media]=await Promise.all([get(maradIndex).then(body=>({ok:true,items:parseMaradAdvisories(body,Date.now())})).catch(()=>({ok:false,items:[] as RegionalMaritimeReport[]})),Promise.all(indexes.map(url=>get(url).then(body=>({ok:true,items:parseRegionIndex(JSON.parse(body))})).catch(()=>({ok:false,items:[] as RegionalMaritimeReport[]}))))]);
 const seeds=regionalSeed.filter(r=>r.kind!=="official-advisory"||!advisories.ok);
 return {items:currentRegionalReports([...advisories.items,...seeds,...media.flatMap(m=>m.items)],Date.now()),advisoryResponded:advisories.ok,indexResponding:media.filter(m=>m.ok).length,indexTotal:media.length};
},["oib-maritime-regional-v1"],{revalidate:86400,tags:["oib-nav-policy-v1"]});
