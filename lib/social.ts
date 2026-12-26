export const socialTopics=[
 {name:"Geopolitics",query:"geopolitics OR diplomacy OR sanctions",description:"Diplomatic and geopolitical reporting"},
 {name:"Energy & shipping",query:"oil market OR fuel supply OR shipping disruption",description:"Energy markets and commercial shipping"},
 {name:"Cybersecurity",query:"cyberattack OR data breach OR cybersecurity",description:"Incident reporting and company disclosures"},
 {name:"Economics",query:"inflation OR central bank OR GDP",description:"Macro and monetary-policy reporting"},
 {name:"Civil stability",query:"protests OR strikes OR supply shortages",description:"Public reports of disruption and unrest"}
] as const;
export const xSearchLink=(q:string)=>"https://x.com/search?q="+encodeURIComponent(q)+"&f=live";
export type SocialPost={id:string;author:string;name:string;createdAt:string;url:string};
export type SocialFeed={state:"disabled"|"ready"|"unavailable";posts:SocialPost[];checkedAt:string|null;refreshSeconds:number};
export function parseAccounts(value:string|undefined):string[]{
 return Array.from(new Set((value??"").split(/[\s,]+/).map(v=>v.replace(/^@/,"").toLowerCase()).filter(v=>/^[a-z0-9_]{1,15}$/.test(v)))).slice(0,15);
}
export function makeQuery(accounts:string[]):string {
 return "("+accounts.map(a=>"from:"+a).join(" OR ")+") -is:retweet -is:reply";
}
export function parsePosts(payload:unknown):SocialPost[]{
 if(!payload||typeof payload!=="object")return [];
 const p=payload as {data?:unknown;includes?:{users?:unknown}};
 const users=Array.isArray(p.includes?.users)?p.includes.users:[];
 const posts=Array.isArray(p.data)?p.data:[];
 const results:SocialPost[]=[];
 const seen=new Set<string>();
 for(const raw of posts){
  if(!raw||typeof raw!=="object")continue;
  const item=raw as Record<string,unknown>;
  if(typeof item.id!=="string"||!/^\d{1,19}$/.test(item.id)||seen.has(item.id)||typeof item.author_id!=="string"||typeof item.created_at!=="string"||!Number.isFinite(Date.parse(item.created_at))||item.possibly_sensitive===true)continue;
  const author=users.find(u=>u&&typeof u==="object"&&u.id===item.author_id);
  if(!author||typeof author.username!=="string"||!(/^[a-zA-Z0-9_]{1,15}$/.test(author.username)))continue;
  seen.add(item.id);
  results.push({id:item.id,author:author.username,name:typeof author.name==="string"?author.name:author.username,createdAt:item.created_at,url:"https://x.com/"+author.username+"/status/"+item.id});
 }
 return results.sort((a,b)=>Date.parse(b.createdAt)-Date.parse(a.createdAt)).slice(0,10);
}
