// Only finite categories leave the request handler. No raw URLs or visitor identifiers.
export const trafficSources = ["facebook","instagram","meta","x","youtube","google","bing","other-referral","direct","internal"] as const;
export const trafficMedia = ["paid","organic","referral","unknown","internal"] as const;
export const trafficCampaigns = ["website","reels","global-risk","taiwan","cuba","iran","cyber","hormuz","other","none"] as const;
export const trafficSections = ["home","countries","topics","conflicts","naval","advisories","archive","alerts","signals","incidents","compare","information"] as const;
type Source = typeof trafficSources[number];
type Medium = typeof trafficMedia[number];
type Campaign = typeof trafficCampaigns[number];
type Section = typeof trafficSections[number];
export type TrafficBucket = {source:Source;medium:Medium;campaign:Campaign;section:Section};

const ownHosts = new Set(["openintelbrief.com","www.openintelbrief.com"]);
const sourceAliases:Record<string,Source> = {
 facebook:"facebook",fb:"facebook",instagram:"instagram",ig:"instagram",meta:"meta",
 messenger:"meta",msg:"meta",an:"meta",audience_network:"meta",
 x:"x",twitter:"x",youtube:"youtube",yt:"youtube",google:"google",bing:"bing",
};
const paidMedia = new Set(["paid","paid-social","paid_social","cpc","ppc","ads","paidsearch","paid_search","display"]);
const organicMedia = new Set(["organic","organic_social","organic-social","social","social-network","organic_search"]);
const lower = (value:string|null) => (value??"").trim().toLowerCase();
const domain = (hostname:string,root:string) => hostname === root || hostname.endsWith("."+root);

export function trafficSection(pathname:string):Section|null {
 const p=pathname.replace(/\/$/,"")||"/";
 if(p==="/")return "home";
 if(p==="/countries"||/^\/countries\/[a-z]{2}$/i.test(p))return "countries";
 if(/^\/topics\/[a-z0-9-]+$/.test(p))return "topics";
 if(/^\/conflicts(?:\/[a-z0-9-]+)?$/.test(p))return "conflicts";
 if(["/naval","/advisories","/archive","/alerts","/signals","/incidents","/compare"].includes(p))return p.slice(1) as Section;
 if(["/about","/contact","/privacy","/methodology"].includes(p))return "information";
 return null;
}
function refSource(raw:string|null):Source{
 if(!raw)return "direct";
 let h:string;try{h=new URL(raw).hostname.toLowerCase();}catch{return "direct";}
 if(ownHosts.has(h))return "internal";
 if(domain(h,"facebook.com")||domain(h,"fb.com")||h==="fb.me")return "facebook";
 if(domain(h,"instagram.com"))return "instagram";
 if(domain(h,"messenger.com"))return "meta";
 if(domain(h,"x.com")||domain(h,"twitter.com")||h==="t.co")return "x";
 if(domain(h,"youtube.com")||h==="youtu.be")return "youtube";
 if(h==="google.com"||h==="www.google.com"||/^www\.google\.[a-z.]{2,12}$/.test(h))return "google";
 if(domain(h,"bing.com"))return "bing";
 return "other-referral";
}
export function classifyTraffic(url:Pick<URL,"pathname"|"searchParams">,referrer:string|null):TrafficBucket|null{
 const section=trafficSection(url.pathname);
 if(!section)return null;
 const ref=refSource(referrer);
 const tag=lower(url.searchParams.get("utm_source"));
 const tagged=Object.hasOwn(sourceAliases,tag)?sourceAliases[tag]:undefined;
 // Do not persist or transmit click IDs; mere presence cannot establish paid status.
 const source:Source=tagged??(ref==="direct"&&url.searchParams.has("fbclid")?"meta":ref);
 let medium:Medium=source==="internal"?"internal":source==="other-referral"?"referral":"unknown";
 const m=lower(url.searchParams.get("utm_medium"));
 if(source!=="internal"&&source!=="direct"){
  if(paidMedia.has(m))medium="paid";
  else if(organicMedia.has(m))medium="organic";
  else if((source==="google"||source==="bing")&&!url.searchParams.has("gclid")&&!url.searchParams.has("msclkid"))medium="organic";
 }
 const raw=lower(url.searchParams.get("utm_campaign")).replace(/^oib[-_]/,"").replaceAll("_","-");
 const campaign:Campaign=raw&&source!=="internal"?(trafficCampaigns.includes(raw as Campaign)?raw as Campaign:"other"):"none";
 return {section,source,medium,campaign};
}
export function eligibleDocument(method:string,headers:Headers):boolean{
 if(method!=="GET"||!headers.get("accept")?.toLowerCase().includes("text/html"))return false;
 const ua=headers.get("user-agent")??"";
 if(!ua||/bot|spider|crawl|slurp|headless|preview|prerender|uptime|monitoring|facebookexternalhit|facebot|curl|wget|python-requests/i.test(ua))return false;
 if(headers.has("rsc")||headers.has("next-router-prefetch")||headers.has("x-middleware-prefetch"))return false;
 const purpose=(headers.get("purpose")??"")+" "+(headers.get("sec-purpose")??"");
 if(/prefetch|prerender/i.test(purpose))return false;
 const dest=headers.get("sec-fetch-dest");
 return !dest||dest==="document";
}
export function validTrafficBucket(value:unknown):value is TrafficBucket {
 if(!value||typeof value!=="object")return false;
 const v=value as Record<string,unknown>;
 return Object.keys(v).length===4&&trafficSources.includes(v.source as Source)&&trafficMedia.includes(v.medium as Medium)&&trafficCampaigns.includes(v.campaign as Campaign)&&trafficSections.includes(v.section as Section);
}
const sydney = new Intl.DateTimeFormat("en-CA",{timeZone:"Australia/Sydney",year:"numeric",month:"2-digit",day:"2-digit"});
export function trafficDay(now=new Date()):string{
 const parts=sydney.formatToParts(now);
 const get=(type:string)=>parts.find(p=>p.type===type)?.value??"";
 return get("year")+"-"+get("month")+"-"+get("day");
}
