import {byCode} from "./countries.ts";
import {headlineMarkers} from "./location-markers.ts";

// Country labels refer to named geographic subjects, not publisher headquarters or precise event sites.
export function reportCountries(codes:readonly string[]=[] ,headline=""):string[]{
 const explicit=codes.flatMap(code=>{const c=byCode(code);return c?[c.name]:[];});
 const named=headlineMarkers(headline).filter(m=>m.kind==="country").map(m=>m.label);
 return [...new Set([...explicit,...named])];
}
export function reportGeography(codes:readonly string[]=[],headline=""):string{
 const names=reportCountries(codes,headline);
 if(names.length)return names.join(" · ");
 const named=headlineMarkers(headline).filter(m=>m.kind!=="country").map(m=>m.label);
 return named.length?named.join(" · "):"Location not established";
}
