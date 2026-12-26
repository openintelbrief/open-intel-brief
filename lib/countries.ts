export const regions = ["Africa", "Asia", "Europe", "North America", "South America", "Oceania"] as const;
export type Region = typeof regions[number];
export type Country = { code: string; numeric: string; name: string; region: Region };
const groups: Record<Region,string> = {
  Africa: "DZ012 AO024 BJ204 BW072 BF854 BI108 CV132 CM120 CF140 TD148 KM174 CG178 CD180 DJ262 EG818 GQ226 ER232 SZ748 ET231 GA266 GM270 GH288 GN324 GW624 CI384 KE404 LS426 LR430 LY434 MG450 MW454 ML466 MR478 MU480 MA504 MZ508 NA516 NE562 NG566 RW646 ST678 SN686 SC690 SL694 SO706 ZA710 SS728 SD729 TZ834 TG768 TN788 UG800 ZM894 ZW716",
  Asia: "AF004 AM051 AZ031 BH048 BD050 BT064 BN096 KH116 CN156 CY196 GE268 IN356 ID360 IR364 IQ368 IL376 JP392 JO400 KZ398 KW414 KG417 LA418 LB422 MY458 MV462 MN496 MM104 NP524 KP408 OM512 PK586 PS275 PH608 QA634 SA682 SG702 KR410 LK144 SY760 TJ762 TH764 TL626 TR792 TM795 AE784 UZ860 VN704 YE887",
  Europe: "AL008 AD020 AT040 BY112 BE056 BA070 BG100 HR191 CZ203 DK208 EE233 FI246 FR250 DE276 GR300 HU348 IS352 IE372 IT380 LV428 LI438 LT440 LU442 MT470 MD498 MC492 ME499 NL528 MK807 NO578 PL616 PT620 RO642 RU643 SM674 RS688 SK703 SI705 ES724 SE752 CH756 UA804 GB826 VA336",
  "North America": "AG028 BS044 BB052 BZ084 CA124 CR188 CU192 DM212 DO214 SV222 GD308 GT320 HT332 HN340 JM388 MX484 NI558 PA591 KN659 LC662 VC670 TT780 US840",
  "South America": "AR032 BO068 BR076 CL152 CO170 EC218 GY328 PY600 PE604 SR740 UY858 VE862",
  Oceania: "AU036 FJ242 KI296 MH584 FM583 NR520 NZ554 PW585 PG598 WS882 SB090 TO776 TV798 VU548"
};
const display = new Intl.DisplayNames(["en"], {type:"region"});
const overrides: Record<string,string> = { US:"United States", GB:"United Kingdom", PS:"Palestine", VA:"Vatican City", CG:"Republic of the Congo", CD:"Democratic Republic of the Congo", CZ:"Czechia", CI:"Côte d’Ivoire", KR:"South Korea", KP:"North Korea", TR:"Türkiye", TZ:"Tanzania", BO:"Bolivia", VE:"Venezuela", IR:"Iran", LA:"Laos", VN:"Vietnam", MD:"Moldova", SZ:"Eswatini", FM:"Micronesia" };
export const countries: Country[] = regions.flatMap(region=>groups[region].split(" ").map(entry=>({code:entry.slice(0,2),numeric:entry.slice(2),region,name:overrides[entry.slice(0,2)] ?? display.of(entry.slice(0,2)) ?? entry.slice(0,2)}))).sort((a,b)=>a.name.localeCompare(b.name,"en"));
export const byCode = (code:string) => countries.find(c=>c.code===code.toUpperCase());
export const byNumeric = (numeric:string|number|undefined) => countries.find(c=>c.numeric===String(numeric).padStart(3,"0"));
const aliases: Record<string,string> = {US:"USA United States of America",GB:"UK Britain Great Britain",AU:"Australia AUS",NZ:"NZ New Zealand",TR:"Turkey",CZ:"Czech Republic",CI:"Ivory Coast",MM:"Burma",SZ:"Swaziland",VA:"Holy See",PS:"State of Palestine",KR:"Republic of Korea",KP:"DPRK",CD:"DR Congo DRC",RU:"Russian Federation"};
const normal = (v:string)=>v.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim();
export function searchCountries(q:string,region:string="All regions") { const term=normal(q); return countries.filter(c=>(region==="All regions"||c.region===region) && (!term || normal([c.name,c.code,aliases[c.code]??""].join(" ")).includes(term))); }
export const countryHref = (code:string)=>"/countries/"+code.toLowerCase();
