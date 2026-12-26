export const domains = [
 {id:"energy",title:"Energy security"},
 {id:"cyber",title:"Cybersecurity"},
 {id:"stability",title:"Civil stability"},
 {id:"military",title:"Military & conflict"},
 {id:"economy",title:"Monetary policy"}
] as const;
export type Domain=typeof domains[number]["id"];
export type Point={period:string;value:number;minimum?:boolean};
export type IntelMetric={id:string;title:string;domain:Domain;unit:string;source:string;href:string;note:string;points:Point[];state:"reported"|"unavailable"|"error";mode:"automatic"|"snapshot"|"source-only";display?:string;};
export const wbMetrics=[
 {id:"EG.IMP.CONS.ZS",title:"Net energy imports",domain:"energy",unit:"% of energy use",note:"Negative values indicate net exports; not strategic reserves."},
 {id:"VC.IHR.PSRC.P5",title:"Intentional homicide rate",domain:"stability",unit:"per 100,000 people",note:"A historical crime indicator, not a total count of crimes."},
 {id:"SN.ITK.DEFC.ZS",title:"Prevalence of undernourishment",domain:"stability",unit:"% of population",note:"Food-security context, not grocery stockouts. Estimates may have a reporting floor."},
 {id:"MS.MIL.XPND.GD.ZS",title:"Military expenditure",domain:"military",unit:"% of GDP",note:"SIPRI via World Bank; annual historical spending, not operational activity."},
 {id:"EG.ELC.ACCS.ZS",title:"Electricity access",domain:"energy",unit:"% of population",note:"Annual access to electricity; not a measure of current blackouts."},
 {id:"IT.NET.SECR.P6",title:"Secure internet servers",domain:"cyber",unit:"per million people",note:"Netcraft / World Bank: public digital infrastructure indicator, not an attack count or security rating."},
 {id:"IT.NET.USER.ZS",title:"Internet usage",domain:"cyber",unit:"% of population",note:"ITU / World Bank: digital exposure context, not cyber incidents."},
 {id:"SN.ITK.MSFI.ZS",title:"Moderate or severe food insecurity",domain:"stability",unit:"% of population",note:"FAO survey-based annual prevalence; not an inventory or grocery shortage count."},
 {id:"MS.MIL.TOTL.P1",title:"Armed forces personnel",domain:"military",unit:"people",note:"Historical aggregate IISS / World Bank estimates, not current deployed personnel or asset locations."},
] as const;
const sourceOnly=(id:string,title:string,domain:Domain,source:string,href:string,note:string):IntelMetric=>({id,title,domain,source,href,note,points:[],unit:"",state:"unavailable",mode:"source-only"});
export function gaps(code:string):IntelMetric[]{
 return [
 sourceOnly("reserves","Strategic fuel reserves","energy",code==="AU"?"Australian Petroleum Statistics":"IEA energy security",code==="AU"?"https://www.energy.gov.au/energy-data/australian-petroleum-statistics":"https://www.iea.org/topics/energy-security","No comparable strategic-only stock figure connected; commercial inventory is not a strategic reserve."),
 sourceOnly("stations","Fuel station outages","energy",code==="AU"?"Australian fuel security":"IEA energy security",code==="AU"?"https://www.energy.gov.au/energy-security":"https://www.iea.org/topics/energy-security","See attributed fuel-shortage reports; no verified nationwide station-level stockout count is available."),
 sourceOnly("retail","Retail fuel prices","energy","Global energy data","https://www.iea.org/data-and-statistics","No directly comparable recent retail price series connected."),
 sourceOnly("incidents","Reported cyber incidents","cyber","ITU cybersecurity","https://www.itu.int/en/ITU-D/Cybersecurity/Pages/default.aspx","National reporting definitions and coverage vary; no country incident total connected."),
 sourceOnly("companies","Affected companies","cyber",code==="AU"?"OAIC data breaches":"National disclosure sources",code==="AU"?"https://www.oaic.gov.au/privacy/notifiable-data-breaches":"https://www.itu.int/en/ITU-D/Cybersecurity/Pages/default.aspx","See the attributed incident reports for named organisations. No complete, verified national company count is available."),
 sourceOnly("disputes","Protests & strikes","stability","ILOSTAT","https://ilostat.ilo.org/topics/industrial-relations/","See attributed protest reports; no comprehensive event count is connected. Labour disputes and public protests are distinct."),
 sourceOnly("groceries","Grocery shortages","stability","FAO food security","https://www.fao.org/food-security-and-nutrition/en/","See the attributed grocery reports; no comprehensive national retailer stockout count is available."),
 sourceOnly("conflict","Public conflict reporting","military","UN News","https://news.un.org/en/","No licensed country event-count feed; public regional reporting is available through the source."),
 sourceOnly("policy","Central bank policy rate","economy","BIS policy rates","https://data.bis.org/topics/CBPOL","No automatic central bank series connected for this country. Policy rates differ by instrument."),
 ];
}
export function wbMetric(meta:typeof wbMetrics[number],code:string,points:Point[],error=false):IntelMetric{
 return {...meta,source:meta.id==="MS.MIL.XPND.GD.ZS"?"World Bank / SIPRI":meta.id==="MS.MIL.TOTL.P1"?"World Bank / IISS":"World Bank – WDI",href:"https://data.worldbank.org/indicator/"+meta.id+"?locations="+code,points,state:error?"error":points.length?"reported":"unavailable",mode:"automatic"};
}
export function mergeMetrics(base:IntelMetric[],overrides:IntelMetric[]){return [...base.map(m=>overrides.find(o=>o.id===m.id)??m),...overrides.filter(o=>!base.some(m=>m.id===o.id))];}
export const number=(v:number)=>new Intl.NumberFormat("en-AU",{maximumFractionDigits:3}).format(v);
