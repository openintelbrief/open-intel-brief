import {uniqueWarnings,type PublicWarning} from "./national-warnings.ts";

export const WARNING_FRESH_MS=5*60_000;
export const WARNING_RETAIN_MS=15*60_000;
export type WarningSnapshot={checkedAt:string;items:PublicWarning[];sources:{id:string;country?:string;ok:boolean}[]};
const age=(s:WarningSnapshot|null,now:number)=>s?now-Date.parse(s.checkedAt):Infinity;
export function warningView(latest:WarningSnapshot|null,lastGood:WarningSnapshot|null,failed:boolean,now:number,country?:string){
 const relevant=(s:WarningSnapshot|null)=>s?.sources.filter(v=>!country||v.country===country||v.id==="gdacs")??[];
 const usable=(s:WarningSnapshot|null)=>!!s&&Number.isFinite(age(s,now))&&age(s,now)>=-60_000&&relevant(s).some(v=>v.ok);
 const current=!failed&&usable(latest)&&age(latest,now)<=WARNING_FRESH_MS;
 const retained=[latest,lastGood].filter((s):s is WarningSnapshot=>usable(s)&&age(s,now)<=WARNING_RETAIN_MS).sort((a,b)=>Date.parse(b.checkedAt)-Date.parse(a.checkedAt))[0];
 const items=(s:WarningSnapshot|null|undefined)=>uniqueWarnings((s?.items??[]).filter(i=>!country||i.country===country),now);
 return {current,items:current?items(latest):[],previous:current?[]:items(retained),previousAt:!current?retained?.checkedAt:undefined};
}
