/** Small, fail-closed parsers for fixed publisher feeds. No upstream HTML is rendered. */
export function plain(s:string):string{
 return s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g,"$1").replace(/<[^>]*>/g," ").replace(/&(#x[0-9a-f]+|#\d+|amp|lt|gt|quot|apos|nbsp|ndash|mdash|rsquo|lsquo|rdquo|ldquo);/gi,(_,e:string)=>{
  if(e[0]==="#"){const v=e[1].toLowerCase()==="x"?parseInt(e.slice(2),16):Number(e.slice(1));return v>0&&v<=0x10ffff?String.fromCodePoint(v):"";}
  return ({amp:"&",lt:"<",gt:">",quot:'"',apos:"'",nbsp:" ",ndash:"–",mdash:"—",rsquo:"’",lsquo:"‘",rdquo:"”",ldquo:"“"} as Record<string,string>)[e.toLowerCase()]??"";
 }).replace(/\s+/g," ").trim();
}
export type FeedSource={id:string;name:string;url:string;region:string;kind:string;hosts:string[]};
export type NewsItem={id:string;title:string;url:string;published:string;source:string;region:string;category:string;countries?:string[]};
export const feedSources:FeedSource[]=[
 {id:"un",name:"UN News",url:"https://news.un.org/feed/subscribe/en/news/all/rss.xml",region:"Global",kind:"World",hosts:["news.un.org"]},
 ...[["africa","Africa"],["asia-pacific","Asia-Pacific"],["europe","Europe"],["americas","Americas"],["middle-east","Middle East"]].map(([id,region])=>({id:"un-"+id,name:"UN News",url:"https://news.un.org/feed/subscribe/en/news/region/"+id+"/feed/rss.xml",region,kind:"World",hosts:["news.un.org"]})),
 {id:"eia",name:"U.S. Energy Information Administration",url:"https://www.eia.gov/rss/todayinenergy.xml",region:"Global",kind:"Energy",hosts:["eia.gov","www.eia.gov"]},
 {id:"fed",name:"Federal Reserve",url:"https://www.federalreserve.gov/feeds/press_all.xml",region:"Americas",kind:"Economy",hosts:["www.federalreserve.gov","federalreserve.gov"]},
 {id:"ecb",name:"European Central Bank",url:"https://www.ecb.europa.eu/rss/press.html",region:"Europe",kind:"Economy",hosts:["www.ecb.europa.eu","ecb.europa.eu"]},
 {id:"uk",name:"UK Government",url:"https://www.gov.uk/search/news-and-communications.atom",region:"Europe",kind:"World",hosts:["www.gov.uk","gov.uk"]},
];
const tag=(raw:string,name:string)=>plain(raw.match(new RegExp("<"+name+"(?:\\s[^>]*)?>([\\s\\S]*?)</"+name+">","i"))?.[1]??"");
function safeUrl(raw:string,source:FeedSource){
 try{const u=new URL(raw);if(u.protocol!=="https:"||u.username||u.password||!source.hosts.includes(u.hostname))return "";u.hash="";return u.href;}catch{return "";}
}
export function category(title:string,kind:string){
 if(/\b(protests?|demonstrations?|labour disputes?|labor disputes?|industrial action|walkouts?|trade unions?|workers' strikes?)\b/i.test(title))return "Civil stability";
 if(/\b(cybersecurity|cybercrime|data breach|cyber incident|cyber risk|cyber[- ]?attack\w*|ransomware|card skimming)\b/i.test(title))return "Cyber";
 if(/\b(oil|fuel|gasoline|petroleum|energy|electricity|gas prices)\b/i.test(title))return "Energy";
 return kind;
}
// Headlines only. Omit violent incident details and operational/tactical material.
export function suitableHeadline(title:string){return title.length>5&&title.length<=240&&!/\b(kill(?:s|ed|ing)?|dead|die|died|dying|deaths?|fatalit\w*|casualt\w*|injur\w*|wounded|gun\w*|shoot\w*|massacre|bomb\w*|missiles?|drones?|attack\w*|assault\w*|ambush\w*|weapon\w*|ammunition|explos\w*|troop movements?|coordinates?|targeting|airstrikes?|shelling|frontline advances?)\b/i.test(title.replace(/\b(?:cyber[- ]?attack\w*|ransomware attack\w*|card[- ]skimming attack\w*)\b/gi,"cyberincident"));}
export function parseNews(xml:string,source:FeedSource,now=Date.now()):NewsItem[]{
 if(!/<(?:rss|feed)(?:\s|>)/i.test(xml))throw Error("Not a recognised feed");
 const nodes=[...xml.matchAll(/<(item|entry)(?:\s[^>]*)?>([\s\S]*?)<\/\1>/gi)].slice(0,100);
 return nodes.flatMap(([,kind,raw])=>{
  const title=tag(raw,"title");if(!suitableHeadline(title))return [];
  let url=tag(raw,"link");if(kind.toLowerCase()==="entry"){
   const links=[...raw.matchAll(/<link\b([^>]*?)\/?\s*>/gi)].map(m=>m[1]);
   const l=links.find(a=>/\brel\s*=\s*["']alternate["']/i.test(a))??links.find(a=>! /\brel\s*=/i.test(a));
   url=plain(l?.match(/\bhref\s*=\s*["']([^"']+)["']/i)?.[1]??"");
  }
  url=safeUrl(url,source);const stamp=Date.parse(tag(raw,"pubDate")||tag(raw,"published")||tag(raw,"updated"));
  if(!url||!Number.isFinite(stamp)||stamp>now+86400000||stamp<now-45*86400000)return [];
  return [{id:url,title,url,published:new Date(stamp).toISOString(),source:source.name,region:source.region,category:category(title,source.kind)}];
 });
}
export function dedupeNews(items:NewsItem[]){const seen=new Set<string>();return [...items].sort((a,b)=>b.published.localeCompare(a.published)||(Number(a.region==="Global")-Number(b.region==="Global"))).filter(i=>{const k=i.title.toLowerCase().replace(/[^a-z0-9]/g,"");if(seen.has(k))return false;seen.add(k);return true;});}
export function parseKev(raw:unknown,now=Date.now()){
 if(!raw||typeof raw!=="object")throw Error("Malformed catalogue");
 const o=raw as {dateReleased?:unknown;count?:unknown;vulnerabilities?:unknown};
 if(typeof o.dateReleased!=="string"||!Number.isFinite(Date.parse(o.dateReleased))||Date.parse(o.dateReleased)>now+86400000||!Array.isArray(o.vulnerabilities)||typeof o.count!=="number"||o.count!==o.vulnerabilities.length)throw Error("Malformed catalogue");
 const days=new Map<string,number>();for(const item of o.vulnerabilities){const d=item?.dateAdded;if(typeof d==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d))&&Date.parse(d)<=now+86400000)days.set(d,(days.get(d)??0)+1);}
 const recent=[...days.entries()].sort(([a],[b])=>a.localeCompare(b)).slice(-12).map(([period,value])=>({period,value}));
 return {count:o.count,date:o.dateReleased.slice(0,10),recent,added30:[...days].filter(([d])=>Date.parse(d)>=now-30*86400000).reduce((a,[,n])=>a+n,0)};
}
