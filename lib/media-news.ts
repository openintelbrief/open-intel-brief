import {plain,strategicHeadline,dedupeNews,type NewsItem} from "./feed-parsers.ts";
import {primaryCategory,relevanceTags,isRoutineNonIntelNews} from "./news-relevance.ts";
import {mediaPublishers,sourceTypeForUrl} from "./source-types.ts";
import {gdeltDate,publisher} from "./incident-reports.ts";
import {headlineMarkers} from "./location-markers.ts";
import {countries,byCode} from "./countries.ts";
// A single bounded article-index query, not direct publisher scraping or a paid wire subscription.
const topics='(diplomacy OR sanctions OR military OR defence OR war OR ceasefire OR election OR energy OR fuel OR oil OR inflation OR economy OR tariffs OR cybersecurity OR ransomware OR "data breach" OR protests OR shortages OR "food insecurity" OR "power outage")';
const domains=Object.keys(mediaPublishers).map(d=>"domain:"+d).join(" OR ");
export const mediaIndexUrl="https://api.gdeltproject.org/api/v2/doc/doc?"+new URLSearchParams({query:topics+" ("+domains+") sourcelang:english",mode:"ArtList",format:"json",maxrecords:"250",timespan:"7d",sort:"DateDesc"});
const regionalQueries=[
 "(Sudan OR Ethiopia OR Eritrea OR Somalia OR Congo OR Yemen OR Saudi OR Iran) (conflict OR diplomacy OR humanitarian OR sanctions OR war)",
 "(Cuba OR Venezuela OR Haiti OR Ukraine OR Myanmar OR Taiwan OR Gaza) (conflict OR diplomacy OR humanitarian OR sanctions OR war)",
];
export const regionalMediaIndexUrls=regionalQueries.map(query=>"https://api.gdeltproject.org/api/v2/doc/doc?"+new URLSearchParams({query:query+" sourcelang:english",mode:"ArtList",format:"json",maxrecords:"100",timespan:"2d",sort:"DateDesc"}));
export function parseMediaNews(raw:unknown,now=Date.now()):NewsItem[]{
 const data=raw as {articles?:unknown[]};if(!data||!Array.isArray(data.articles))throw Error("Media index did not return articles");
 const rows=data.articles.slice(0,250).flatMap(v=>{
  if(!v||typeof v!=="object")return [];
  const a=v as Record<string,unknown>,date=gdeltDate(a.seendate);
  if(typeof a.title!=="string"||typeof a.url!=="string"||!date)return [];
  const p=publisher(a.url),rawTitle=plain(a.title),stamp=Date.parse(date),signal=strategicHeadline(rawTitle);
  if(!p||sourceTypeForUrl(p.url)!=="media"||isRoutineNonIntelNews({title:rawTitle,url:p.url})||!signal||stamp>now||stamp<now-7*86400000)return [];
  const {title,category,scopeTags,countries:codes,strategic,maritimePolicy,maritimeSecurity}=signal;
  // General public-interest signals stay in World, not automatically in narrower topic pages.
  if(!scopeTags.length&&!/\b(?:government|parliament|president|prime minister|governor|minister|regulator|supreme court|trade|markets?|currency|debt|taxes|public services|supply chain|shipping|migration|refugees?|humanitarian|disaster|earthquake|floods?|drought|wildfires?|emergency declaration|public health|power supply|infrastructure)\b/i.test(title))return [];
  if(/\b(?:horoscope|box office|celebrity|movie review|match preview|live stream|TV channel|fantasy football|football results)\b/i.test(title))return [];
  
  const regions=[...new Set(codes.map(c=>byCode(c)?.region).filter(Boolean))];
  const item:NewsItem={id:p.url,title,url:p.url,published:date,dateType:a.dateType==="published"?"published":"indexed",source:p.name,sourceType:"media",region:regions.length===1?regions[0]!:"Global",category,countries:codes,scopeTags,strategic,maritimePolicy,maritimeSecurity};
  return [item];
 });
 return dedupeNews(rows);
}

export function parseMediaGkg(raw:string,now=Date.now()):NewsItem[]{
 const articles:Record<string,string>[]=[];
 for(const row of raw.split("\n")){
  const f=row.split("\t");if(f.length!==27||!publisher(f[4])||sourceTypeForUrl(f[4])!=="media")continue;
  const title=f[26].match(/<PAGE_TITLE>([\s\S]{1,500}?)<\/PAGE_TITLE>/)?.[1];if(!title)continue;
  const publication=f[26].match(/<PAGE_PRECISEPUBTIMESTAMP>(\d{14})<\/PAGE_PRECISEPUBTIMESTAMP>/)?.[1];
  // Only metadata fields leave the parser; no full article, author or location metadata.
  articles.push({title,url:f[4],seendate:publication??f[1],dateType:publication?"published":"indexed"});
 }
 // Parse in chunks so the DOC parser's bound doesn't discard eligible headlines behind irrelevant rows.
 return dedupeNews(Array.from({length:Math.ceil(articles.length/250)},(_,i)=>parseMediaNews({articles:articles.slice(i*250,(i+1)*250)},now)).flat()).slice(0,250);
}
