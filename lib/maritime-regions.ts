// Fixed broad geographic reference points, not observed vessel or incident locations.
export const maritimeRegions={
 "Caribbean":[-75,15],"Gulf of Guinea":[3,1],"Red Sea / Gulf of Aden":[42,16],"Persian Gulf / Hormuz":[54,26],"Baltic Sea":[20,57],"Black Sea":[35,44],"South China Sea":[113,13],"East Asia":[128,29],"Southeast Asian waters":[103,3],"Indian Ocean":[77,-13],"North Atlantic":[-35,38],"Mediterranean":[18,35],"Pacific":[-152,4],"Panama Canal region":[-80,9]
} as const;
export type MaritimeRegion=keyof typeof maritimeRegions;
export type RegionalMaritimeReport={id:string;region:MaritimeRegion;title:string;date:string;source:string;url:string;kind:"official-advisory"|"reviewed"|"indexed"};
export const maradIndex="https://www.maritime.dot.gov/msci-advisories";
const regionRules:[MaritimeRegion,RegExp][]=[
 ["Caribbean",/\b(?:Caribbean|Cuba\w*|Haiti\w*)\b/i],["Gulf of Guinea",/\bGulf of Guinea\b/i],["Red Sea / Gulf of Aden",/\b(?:Red Sea|Gulf of Aden|Bab el Mandeb)\b/i],["Persian Gulf / Hormuz",/\b(?:Persian Gulf|Arabian Gulf|Hormuz|Gulf of Oman)\b/i],["Baltic Sea",/\bBaltic Sea\b/i],["Black Sea",/\b(?:Black Sea|Sea of Azov)\b/i],["South China Sea",/\bSouth China Sea\b/i],["East Asia",/\b(?:Taiwan Strait|East China Sea|Taiwan)\b/i],["Southeast Asian waters",/\b(?:Singapore Strait|Strait of Malacca|Malacca Strait|Southeast Asian waters)\b/i],["Indian Ocean",/\bIndian Ocean\b/i],["North Atlantic",/\bNorth Atlantic\b/i],["Mediterranean",/\bMediterranean\b/i],["Pacific",/\b(?:Pacific Ocean|South Pacific)\b/i],["Panama Canal region",/\bPanama Canal\b/i]
];
export function referencedMaritimeRegions(title:string){return regionRules.filter(([,re])=>re.test(title)).map(([region])=>region);}
export function currentRegionalReports(rows:RegionalMaritimeReport[],now:number){
 const seen=new Set<string>();return rows.filter(r=>{const age=now-Date.parse(r.date),key=r.region+"|"+r.id;if(!Number.isFinite(age)||age<0||age>28*86400000||seen.has(key))return false;seen.add(key);return true;}).sort((a,b)=>b.date.localeCompare(a.date));
}
const strip=(s:string)=>s.replace(/<[^>]*>/g," ").replace(/&(?:nbsp|amp);/g," ").replace(/\s+/g," ").trim();
function dateOnly(value:string){const m=value.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);if(!m)return undefined;const iso=m[3]+"-"+m[1].padStart(2,"0")+"-"+m[2].padStart(2,"0");const t=Date.parse(iso);return Number.isFinite(t)&&new Date(t).toISOString().slice(0,10)===iso?iso:undefined;}
// Only active commercial-industry advisories, broad area, issue date and source index.
// Never parse the detail pages, operations reports or incident-coordinate feeds.
export function parseMaradAdvisories(html:string,now:number):RegionalMaritimeReport[]{
 if(!/Active Advisories/i.test(html))throw Error("Advisory table missing");
 const reports:RegionalMaritimeReport[]=[];let recognised=0;
 for(const row of html.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)){
  const cells=[...row[1].matchAll(/<td\b[^>]*>([\s\S]*?)<\/td>/gi)].map(m=>strip(m[1]));
  if(cells.length<4||cells[1].toLowerCase()!=="active")continue;
  const date=dateOnly(cells[2]),expiry=dateOnly(cells[3]),id=cells[0].match(/^\d{4}-\d{3}\b/)?.[0];
  if(!date||!expiry||!id)continue;recognised++;if(now>=Date.parse(expiry)+86400000)continue;
  for(const region of referencedMaritimeRegions(cells[0]))reports.push({id,region,title:"Commercial shipping security advisory · "+region,date,source:"US Maritime Administration",url:maradIndex,kind:"official-advisory"});
 }
 if(!recognised)throw Error("Active advisory rows not recognised");
 return currentRegionalReports(reports,now);
}
// Reviewed summaries of dated public reporting. No platform names or incident positions.
export const regionalSeed:RegionalMaritimeReport[]=[
 {id:"2026-017",region:"Gulf of Guinea",title:"Commercial shipping security advisory · Gulf of Guinea",date:"2026-12-22",source:"US Maritime Administration · dated snapshot",url:maradIndex,kind:"official-advisory"},
 {id:"2026-016",region:"Caribbean",title:"Commercial shipping security advisory · Caribbean",date:"2026-12-16",source:"US Maritime Administration · dated snapshot",url:maradIndex,kind:"official-advisory"},
 {id:"gulf-freight-20261222",region:"Persian Gulf / Hormuz",title:"Elevated oil freight costs amid regional maritime disruption",date:"2026-12-22T14:45:40Z",source:"Reuters",url:"https://www.reuters.com/business/energy/supertanker-rates-likely-stay-elevated-after-soaring-2026-2026-12-22/",kind:"reviewed"},
 {id:"imo-msc112-redsea",region:"Red Sea / Gulf of Aden",title:"IMO committee discusses regional maritime security and review of security guidance",date:"2026-12-18",source:"International Maritime Organization · meeting conclusion",url:"https://www.imo.org/en/mediacentre/meetingsummaries/pages/msc-112-meeting-summary.aspx",kind:"reviewed"},
 {id:"imo-msc112-gulf",region:"Persian Gulf / Hormuz",title:"IMO committee considers maritime security concerns",date:"2026-12-18",source:"International Maritime Organization · meeting conclusion",url:"https://www.imo.org/en/mediacentre/meetingsummaries/pages/msc-112-meeting-summary.aspx",kind:"reviewed"},
 {id:"cuba-tensions-20261224",region:"Caribbean",title:"US–Cuba tensions and economic uncertainty",date:"2026-12-24",source:"Reuters via Investing.com",url:"https://www.investing.com/news/world-news/cuba-on-edge-as-rumors-of-potential-us-military-action-rattle-island-5103797",kind:"reviewed"},
 {id:"recaap-dec7",region:"Southeast Asian waters",title:"Weekly regional commercial shipping security assessment",date:"2026-12-07",source:"ReCAAP ISC · reporting period end",url:"https://www.recaap.org/resources/ck/files/reports/weekly/2026/ReCAAP%20ISC%20Weekly%20Report%20%2801-07%20Dec%202026%29.pdf",kind:"reviewed"},
 {id:"baltic-sanctions-20261217",region:"Baltic Sea",title:"Germany discusses stronger maritime sanctions enforcement",date:"2026-12-17",source:"Reuters",url:"https://www.reuters.com/world/germany-could-board-uncooperative-vessels-russian-shadow-fleet-crackdown-2026-12-17/",kind:"reviewed"},
 {id:"taiwan-dispute-20261224",region:"East Asia",title:"Taiwan rejects China's claims of maritime regulatory authority",date:"2026-12-24T02:13:53Z",source:"Reuters",url:"https://www.reuters.com/world/china/china-launches-maritime-enforcement-east-taiwan-2026-12-24/",kind:"reviewed"}
];
