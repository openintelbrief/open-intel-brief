import {wbMetric,wbMetrics,type IntelMetric} from "./intel";
import {fallbackWdi} from "./wdi-fallback";
export function intelSnapshot(code:string):IntelMetric[]{return wbMetrics.map(m=>{const s=fallbackWdi(m.id,code);const v=wbMetric(m,code,s?.points.map(p=>({period:String(p.year),value:p.value}))??[]);return s?{...v,mode:"snapshot",note:v.note+" Dated World Bank snapshot "+s.snapshot+"."}:v;});}
