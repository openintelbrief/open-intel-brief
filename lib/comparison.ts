import {countries} from "./countries";
import {fallbackWdi} from "./wdi-fallback";
import {axes,type ComparisonData} from "./comparison-axes";
export function comparisonData():ComparisonData{return Object.fromEntries(countries.map(c=>[c.code,axes.map(a=>{const p=fallbackWdi(a.id,c.code)?.points.at(-1);return p&&p.value>=0&&p.value<=100?{year:p.year,value:p.value}:null;})]));}
