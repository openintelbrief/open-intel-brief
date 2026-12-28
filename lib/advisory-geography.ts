import type {Advisory} from "./transport-advisories.ts";
// Schematic regional references only; never derived from notice coordinates.
// A neighbouring country is not necessarily subject to the advisory.
export const advisoryRegions:Record<string,{point:[number,number];countries:string[];nearby?:string[]}>={
 "Persian Gulf / Gulf of Oman":{point:[56,25],countries:[],nearby:["IR","OM","AE","SA","QA","BH","KW","IQ"]},
 "Red Sea / Gulf of Aden":{point:[42,17],countries:[],nearby:["YE","SA","SD","ER","DJ","EG","SO"]},
 "Black Sea region":{point:[34,43],countries:[],nearby:["UA","RU","TR","RO","BG","GE"]},
 "Gulf of Guinea":{point:[3,2],countries:[],nearby:["NG","GH","BJ","TG","CM","GA","GQ","CI"]},
 "Western Indian Ocean":{point:[62,2],countries:[],nearby:["SO","KE","TZ","SC","MU","MG","OM","YE"]},
 "Haiti / Caribbean":{point:[-73,19],countries:["HT"],nearby:["CU","DO","JM","BS"]},
 "Saudi Arabia":{point:[45,24],countries:["SA"]},"Jordan":{point:[36,31],countries:["JO"]},
 "Lebanon":{point:[36,34],countries:["LB"]},"Iraq":{point:[44,33],countries:["IQ"]},
 "Iran":{point:[53,32],countries:["IR"]},"Russia":{point:[92,58],countries:["RU"]},
 "Ukraine":{point:[31,49],countries:["UA"]},"Sudan":{point:[30,16],countries:["SD"]},
 "South Sudan":{point:[30,7],countries:["SS"]},"Pakistan":{point:[69,30],countries:["PK"]},
 "Afghanistan":{point:[66,34],countries:["AF"]},"Yemen":{point:[47,16],countries:["YE"]},
 "Mali":{point:[-4,18],countries:["ML"]},"Libya":{point:[18,27],countries:["LY"]},
 "Syria":{point:[38,35],countries:["SY"]},"Somalia":{point:[46,6],countries:["SO"]},
 "Israel / Palestinian territories":{point:[35,32],countries:["IL","PS"]},
 "DR Congo":{point:[23,-3],countries:["CD"]},"Myanmar":{point:[96,20],countries:["MM"]},
 "Ethiopia":{point:[39,9],countries:["ET"]},"Cuba":{point:[-79,22],countries:["CU"]},
 "Venezuela":{point:[-66,8],countries:["VE"]},"North Korea":{point:[127,40],countries:["KP"]},
 "Taiwan":{point:[121,24],countries:["TW"]},"South China Sea":{point:[114,12],countries:[],nearby:["CN","VN","PH","MY","BN","TW"]}
};
export function advisoryRelation(i:Advisory,code:string):"named"|"regional"|undefined{
 const r=advisoryRegions[i.region];return r?.countries.includes(code)?"named":r?.nearby?.includes(code)?"regional":undefined;
}

// Named applicability takes precedence over nearby regional context in a multi-country watch.
export function advisoryScopeRelation(i:Advisory,codes:readonly string[]):"named"|"regional"|undefined{
 const relations=codes.map(code=>advisoryRelation(i,code));
 return relations.includes("named")?"named":relations.includes("regional")?"regional":undefined;
}
