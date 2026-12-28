import type {WireItem} from "./intel-wire.ts";
import {countries,byCode} from "./countries.ts";
import {headlineMarkers} from "./location-markers.ts";
import {conflicts} from "./conflicts.ts";

type GeographicWireItem=Pick<WireItem,"title"|"summary"|"conflictRelated"|"countries">;
export type WireMapTargets={countryCodes:string[];conflictSlugs:string[]};

// Map references only: use the published wire's broad country tags, or the
// existing headline matcher for older cached responses. Never infer a position
// from the publisher's location, military activity or names of military assets.
export function wireMapTargets(item:GeographicWireItem|null|undefined):WireMapTargets{
 if(!item)return {countryCodes:[],conflictSlugs:[]};
 const codes=item.countries?.length?item.countries:headlineMarkers(item.title)
  .filter(m=>m.kind==="country").flatMap(m=>countries.find(c=>c.name===m.label)?.code??[]);
 const countryCodes=[...new Set(codes.map(code=>byCode(code)?.code).filter((code):code is string=>!!code))];
 const has=(code:string)=>countryCodes.includes(code);
 const text=item.title+" "+item.summary;
 const relevant=item.conflictRelated||/\b(?:communal violence|armed violence|armed groups?|rebel attacks?|humanitarian crisis|civil war|conflict displacement)\b/i.test(text);
 // A country can participate in more than one watch. Use specific geography
 // for overlapping watches rather than pulsing every diamond in that country.
 const border=has("SD")&&has("ET")&&relevant;
 const matches:Record<string,boolean>={
  "cuba-us":has("CU")&&relevant&&(has("US")||/\b(?:U\.?S\.?|United States|American)\b/i.test(text)),
  "russia-ukraine":has("UA")&&relevant,
  "iran-hormuz":/\bHormuz\b/i.test(text)||(has("IR")&&relevant&&!has("CU")&&!has("PS")&&!has("LB")),
  "sudan":has("SD")&&relevant&&!border,
  "sudan-ethiopia":border,
  "yemen":has("YE")&&relevant,
  "myanmar":has("MM")&&relevant,
  "gaza":has("PS")&&relevant,
  "drc":has("CD")&&relevant,
 };
 return {countryCodes,conflictSlugs:conflicts.filter(c=>matches[c.slug]).map(c=>c.slug)};
}

// A matched conflict report uses the existing conflict reference in place of
// country outlines. A separate non-conflict report can still outline that country.
export function wireMapFeedTargets(items:readonly GeographicWireItem[]):WireMapTargets{
 const countries=new Set<string>(),conflicts=new Set<string>();
 for(const item of items){
  const targets=wireMapTargets(item);
  if(targets.conflictSlugs.length)for(const slug of targets.conflictSlugs)conflicts.add(slug);
  else for(const code of targets.countryCodes)countries.add(code);
 }
 return {countryCodes:[...countries],conflictSlugs:[...conflicts]};
}
