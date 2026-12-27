// Conservative headline/topic classification. No operational detail enrichment.
export type NewsScope="world"|"security"|"geopolitical"|"military"|"energy"|"economy"|"stability"|"cyber"|"ukraine"|"hormuz";
type TopicScope=Exclude<NewsScope,"world"|"security">;
type Item={title:string;category?:string;topic?:string;summary?:string;countries?:string[];scopeTags?:Exclude<NewsScope,"world">[]};
const patterns={
 military:/\b(?:military(?![- ](?:backed|led|run|appointed))|armed forces|armed conflict|conflict-related (?:development|report)|clashes|fighting|airstrikes?|armed hostilities|hostilities|wars?|wartime|defen[cs]e|NATO|ceasefires?|peacekeeping|disarmament|arms control|security alliance|conflict-related displacement)\b/i,
 geopolitical:/\b(?:diplomac\w*|diplomatic|foreign polic\w*|foreign minister|international relations|summit|bilateral|multilateral|sanctions?|trade truce|trade agreement|peace talks|peace conference|peace negotiations|ceasefire talks|peace process|elections?|territorial dispute|international court|UN Security Council|state visit|regional talks|regional security|diplomatic report|tensions|treaty|recognition of|cross-border cooperation)\b/i,
 energy:/\b(?:energy|oil|fuel|petrol|gasoline|diesel|petroleum|electricity|power outages?|natural gas|LNG|gas prices|refin(?:ery|eries)|energy security)\b/i,
 economy:/\b(?:econom\w*|inflation|GDP|unemployment|interest rates?|cash rate|central bank|monetary policy|tariffs?|trade agreement|trade truce|export controls?|recession|budget|financial markets?|banking)\b/i,
 stability:/\b(?:protests?|demonstrations?|labou?r disputes?|industrial action|walkouts?|trade unions?|workers.? strikes?|civil unrest|food insecurity|humanitarian (?:needs|crisis)|grocery shortages?|supermarket shortages?|stockouts?)\b/i,
 cyber:/\b(?:cybersecurity|cybercrime|data breaches?|cyber incidents?|cyber risks?|cyber[- ]?attack\w*|ransomware|card skimming|data leak\w*)\b/i,
};
const categoryScopes:Record<string,TopicScope>={Military:"military",Geopolitics:"geopolitical",Energy:"energy",Economy:"economy","Civil stability":"stability",Cyber:"cyber",Policy:"geopolitical"};
export function relevanceTags(item:Item):TopicScope[]{
 if(item.scopeTags)return item.scopeTags.filter((tag):tag is TopicScope=>tag!=="security");
 const text=item.title+" "+(item.summary??"");const cat=item.category??item.topic??"";
 const tags=new Set<TopicScope>();
 for(const [key,pattern] of Object.entries(patterns))if(pattern.test(text))tags.add(key as TopicScope);
 const explicit=categoryScopes[cat];if(explicit)tags.add(explicit);
 // Corporate cyber reports may discuss banking/energy as their setting; topic classification still permits genuine cross-domain reporting.
 const ukraine=/\b(?:ukrain\w*|russia\w*|kyiv|moscow)\b/i.test(text)||item.countries?.some(c=>c==="UA"||c==="RU");
 if(ukraine&&(tags.has("military")||tags.has("geopolitical")||tags.has("energy")))tags.add("ukraine");
 const gulf=/\b(?:iran\w*|hormuz|persian gulf|gulf of oman)\b/i.test(text)||item.countries?.includes("IR");
 const bypass=/\b(?:saudi arabia|saudi|united arab emirates|UAE|oman|qatar|kuwait|bahrain)\b/i.test(text);
 if(gulf&&(tags.has("military")||tags.has("geopolitical")||tags.has("energy"))||bypass&&tags.has("energy")&&/\b(?:shipping|transit|export|pipeline|chokepoint|strait|bypass)\b/i.test(text))tags.add("hormuz");
 return [...tags];
}
export function newsMatchesScope(item:Item,scope:NewsScope){if(scope==="world")return true;const tags=relevanceTags(item);return scope==="security"?tags.includes("geopolitical")||tags.includes("military"):tags.includes(scope);}
export function isPolicyHeadline(title:string){return /\b(?:ratif(?:y|ies|ied|ication)|(?:sign|signs|signed|adopt|adopts|adopted|approve|approves|approved|propose|proposes|proposed|negotiate|negotiates|negotiated|urge|urges|urged|call(?:s|ed)? for)\b.{0,85}\b(?:treaty|convention|legislation|bill|agreement|regulation|framework|policy|law)|(?:treaty|convention|bill)\b.{0,50}\b(?:ratification|adopted|approved|signed))\b/i.test(title);}
export function primaryCategory(title:string,kind:string){
 if(isPolicyHeadline(title))return "Policy";
 const tags=relevanceTags({title});
 // Dedicated publisher categories are retained; generic feeds use explicit headline evidence.
 if(kind!=="World"&&categoryScopes[kind])return kind;
 for(const [tag,name] of [["cyber","Cyber"],["energy","Energy"],["stability","Civil stability"],["military","Military"],["geopolitical","Geopolitics"],["economy","Economy"]] as const)if(tags.includes(tag))return name;
 return "World";
}
export const topicScopes:Record<string,NewsScope>={security:"security",geopolitical:"geopolitical",military:"military",energy:"energy",economy:"economy",stability:"stability",cyber:"cyber","russia-ukraine":"ukraine","iran-hormuz":"hormuz"};
export const newsTitles:Record<NewsScope,string>={world:"Global newswire",security:"Geopolitics & security newswire",geopolitical:"Geopolitical newswire",military:"Military & defence newswire",energy:"Energy & infrastructure newswire",economy:"Economic newswire",stability:"Civil stability newswire",cyber:"Cyber newswire",ukraine:"Russia–Ukraine newswire",hormuz:"Iran & Hormuz newswire"};
