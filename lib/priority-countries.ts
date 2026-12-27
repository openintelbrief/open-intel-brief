import {countryHeat,type BriefItem} from "./brief.ts";
import {conflicts} from "./conflicts.ts";
import {byCode} from "./countries.ts";
// Existing reviewed conflict-watch coverage plus named crisis/tension watches; not all are at war.
export const monitoredCountries=[...new Set([...conflicts.flatMap(c=>[...c.countries]),"CU","HT","AF","LB","SY","SO"])];
export function priorityCountries(items:BriefItem[],now:number){
 const heat=countryHeat(items,7,now);
 const ranked=Object.keys(heat).filter(code=>byCode(code)).sort((a,b)=>heat[b]-heat[a]||a.localeCompare(b));
 const watched=[...monitoredCountries].sort((a,b)=>(heat[b]??0)-(heat[a]??0)||a.localeCompare(b));
 return [...watched,...ranked.filter(c=>!watched.includes(c)).slice(0,8)].map(code=>({code,count:heat[code]??0,watch:monitoredCountries.includes(code)}));
}
