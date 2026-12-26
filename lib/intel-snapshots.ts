import type {IntelMetric,Domain,Point} from "./intel";
const p=(period:string,value:number,minimum=false):Point=>({period,value,...(minimum?{minimum:true}:{})});
function snapshot(id:string,title:string,domain:Domain,unit:string,source:string,href:string,note:string,points:Point[],display?:string):IntelMetric{return {id,title,domain,unit,source,href,note,points,state:"reported",mode:"snapshot",display};}
const asd="https://www.cyber.gov.au/news/asd-releases-seventh-annual-cyber-threat-report-2025-26";
const abs="https://www.abs.gov.au/statistics/labour/earnings-and-working-conditions/industrial-disputes-australia/sep-2026";
const rba="https://www.rba.gov.au/statistics/cash-rate/index.html";
const fuel="https://fuelplan.gov.au/fuel-statistics";
const eia="https://www.eia.gov/dnav/pet/pet_stoc_wstk_dcu_nus_w.htm";
export const nationalSnapshots:Record<string,IntelMetric[]>={
 AU:[
 snapshot("reserves","Petrol MSO reserve coverage","energy","days at normal consumption","Australian Government Fuel Plan",fuel,"Minimum Stockholding Obligation (MSO) stocks; includes qualifying stocks on water. Not a government-owned crude reserve.",[p("Mar qtr 2026 avg",37),p("2026-12-15",41)]),
 snapshot("diesel-reserve","Diesel MSO reserve coverage","energy","days at normal consumption","Australian Government Fuel Plan",fuel,"MSO stock coverage, not a forecast of days until depletion.",[p("Mar qtr 2026 avg",32),p("2026-12-15",33)]),
 snapshot("jet-reserve","Jet fuel MSO reserve coverage","energy","days at normal consumption","Australian Government Fuel Plan",fuel,"MSO stock coverage. Includes qualifying stocks on water.",[p("Mar qtr 2026 avg",30),p("2026-12-15",30)]),
 snapshot("stations","Service stations with fuel stockouts","energy","sites","Australian Government Fuel Plan",fuel,"Calculated sum of mutually exclusive categories: 21 unleaded only, 56 diesel only, 62 both, across 8,167 reporting sites.",[p("2026-12-11",128),p("2026-12-18",139)]),
 snapshot("stations-both","Service stations out of both petrol & diesel","energy","sites","Australian Government Fuel Plan",fuel,"All types of both fuels unavailable; subset of total fuel stockouts.",[p("2026-12-11",53),p("2026-12-18",62)]),
 snapshot("diesel-retail","Retail diesel – five largest cities","energy","AUD/litre","Australian Government Fuel Plan",fuel,"Five-city average reported by ACCC, not a live national price.",[p("2026-12-16",2.39)]),
 snapshot("incidents","Cybercrime reports","cyber","reports received","ASD / ReportCyber",asd,"Published rounded lower bounds; reports are not a count of confirmed attacks.",[p("FY 2024–25",84700,true),p("FY 2025–26",82000,true)]),
 snapshot("cyber-response","Cyber incidents responded to","cyber","incidents","ASD",asd,"ASD response workload, not all incidents in Australia. 2025–26 is a rounded lower bound.",[p("FY 2024–25",1253),p("FY 2025–26",1500,true)]),
 snapshot("breach","Notifiable data breach notifications","cyber","notifications","OAIC","https://www.oaic.gov.au/news/media-centre/large-scale-data-breaches-on-the-rise%2C-latest-oaic-statistics-reveal","Notifications include non-cyber breaches and do not identify unique companies.",[p("Jul–Dec 2025",662),p("Jan–Jun 2026",667)]),
 snapshot("disputes","Industrial disputes (strikes & lockouts)","stability","disputes per quarter","ABS",abs,"Includes ongoing disputes. Does not count general public protests.",[p("Sep 2024",63),p("Dec 2024",69),p("Mar 2025",44),p("Jun 2025",44),p("Sep 2025",87),p("Dec 2025",77),p("Mar 2026",49),p("Jun 2026",49),p("Sep 2026",66)]),
 snapshot("retail","Retail petrol – five largest cities","energy","AUD cents/litre","ACCC","https://fuelplan.gov.au/fuel-statistics","Selected published daily averages from ACCC reports, not a national live price.",[p("2026-02-20",170.9),p("2026-03-31",257.2),p("2026-09-09",209.9),p("2026-09-16",224.2),p("2026-12-16",192)]),
 snapshot("policy","Cash rate target","economy","%","Reserve Bank of Australia",rba,"Decision on 8 Dec 2026: unchanged. Dates show when the rate took effect.",[p("2026-02-04",3.85),p("2026-03-18",4.10),p("2026-05-06",4.35),p("2026-06-17",4.35),p("2026-08-12",4.35),p("2026-09-30",4.60),p("2026-11-04",4.85),p("2026-12-09",4.85)])
 ],
 US:[
 snapshot("reserves","Strategic Petroleum Reserve","energy","million barrels of crude oil","U.S. EIA",eia,"Weekly ending stocks. Excludes commercial crude inventories.",[p("2025-12-19",413),p("2026-12-11",263.1),p("2026-12-18",259.4)]),
 snapshot("retail","Regular gasoline retail price","energy","USD/gallon","U.S. EIA","https://www.eia.gov/dnav/pet/pet_pri_gnd_a_epmr_pte_dpgal_w.htm","National weekly average including taxes.",[p("2026-11-16",3.805),p("2026-11-23",3.642),p("2026-11-30",3.505),p("2026-12-07",3.464),p("2026-12-14",3.393),p("2026-12-21",3.324)]),
 snapshot("policy","Federal funds target range","economy","%","Federal Reserve","https://www.federalreserve.gov/newsevents/pressreleases/monetary20261209a.htm","9 Dec 2026 decision raised the target range by 0.25 percentage points. Range, not a single cash rate.",[p("2026-12-10",4)],"4.00–4.25%")
 ]
};
export const hormuz=snapshot("hormuz","Strait of Hormuz oil transit","energy","million barrels/day","U.S. EIA","https://www.eia.gov/international/content/analysis/special_topics/World_Oil_Transit_Chokepoints/","Published March 2026. Period averages of crude oil and petroleum liquids, not current war-period throughput.",[p("2020",19.2),p("2021",19.7),p("2022",21.9),p("2023",21.8),p("2024",20.7),p("1H 2025",20.9)]);
nationalSnapshots.GB=[snapshot("policy","Bank Rate","economy","%","Bank of England","https://www.bankofengland.co.uk/monetary-policy-summary-and-minutes/2026/december-2026","December decision: maintained at 4%.",[p("2026-12-17",4)])];
for(const code of ["AT","BE","HR","CY","EE","FI","FR","DE","GR","IE","IT","LV","LT","LU","MT","NL","PT","SK","SI","ES"]){
 nationalSnapshots[code]=[snapshot("policy","ECB deposit facility rate","economy","%","European Central Bank","https://www.ecb.europa.eu/press/pr/date/2026/html/ecb.mp261217~97b834c192.en.html","Common euro-area monetary policy. ECB increased its key rates by 0.25 percentage points at the 17 Dec meeting.",[p("2026-12-23",2.75)])];
}
