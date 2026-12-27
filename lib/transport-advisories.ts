export const advisorySources = {
  easa: {name:"EASA · Conflict Zone Information Bulletins",url:"https://www.easa.europa.eu/en/domains/air-operations/czibs",kind:"Aviation"},
  marad:{name:"US maritime security advisories · MARAD/MSCI",url:"https://www.maritime.dot.gov/msci-advisories",kind:"Maritime"}
} as const;
export type AdvisorySource=keyof typeof advisorySources;
export type Advisory={source:AdvisorySource;id:string;region:string;issued:string;revised?:string;until:string};
export const officialNoticeLinks=[
  {name:"FAA · security NOTAMs and restrictions",url:"https://www.faa.gov/air_traffic/publications/us_restrictions",kind:"Aviation"},
  {name:"FAA · official NOTAM search",url:"https://notams.aim.faa.gov/notamSearch/",kind:"Aviation"},
  {name:"UK Hydrographic Office · Notices to Mariners",url:"https://msi.admiralty.co.uk/NoticesToMariners/About",kind:"Maritime"},
  {name:"US maritime security alerts",url:"https://www.maritime.dot.gov/msci-alerts",kind:"Maritime"}
] as const;
// Deliberately retain broad civilian geographic references only. No operational locations,
// exact restriction polygons, route instructions or inference of military plans.
const regions:[RegExp,string][]=[
 [/persian gulf|gulf of oman|hormuz/i,"Persian Gulf / Gulf of Oman"],
 [/red sea|bab el mandeb/i,"Red Sea / Gulf of Aden"],
 [/black sea|sea of azov/i,"Black Sea region"],
 [/gulf of guinea/i,"Gulf of Guinea"],
 [/gulf of aden|somali basin|arabian sea|indian ocean/i,"Western Indian Ocean"],
 [/haiti/i,"Haiti / Caribbean"],
 [/saudi arabia/i,"Saudi Arabia"],[/jordan/i,"Jordan"],[/lebanon/i,"Lebanon"],
 [/iraq/i,"Iraq"],[/iran/i,"Iran"],[/russian federation|russia/i,"Russia"],
 [/ukraine/i,"Ukraine"],[/south sudan/i,"South Sudan"],[/sudan/i,"Sudan"],
 [/pakistan/i,"Pakistan"],[/afghanistan/i,"Afghanistan"],[/yemen/i,"Yemen"],
 [/mali/i,"Mali"],[/libya/i,"Libya"],[/syria/i,"Syria"],[/somalia/i,"Somalia"],
 [/israel|palestin/i,"Israel / Palestinian territories"],[/congo/i,"DR Congo"],
 [/myanmar|burma/i,"Myanmar"],[/ethiopia/i,"Ethiopia"],[/cuba/i,"Cuba"],
 [/venezuela/i,"Venezuela"],[/north korea|korea, north/i,"North Korea"],
 [/taiwan/i,"Taiwan"],[/south china sea/i,"South China Sea"]
];
const regionFor=(title:string)=>regions.find(([pattern])=>pattern.test(title))?.[1];
function plain(html:string){return html.replace(/<[^>]*>/g," ").replace(/&nbsp;|&#160;/gi," ").replace(/&amp;/gi,"&").replace(/&#8211;|&ndash;/gi,"–").replace(/\s+/g," ").trim();}
function date(s:string,format:"dmy"|"mdy"){
 const m=s.trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);if(!m)return;
 const y=m[3],mo=(format==="dmy"?m[2]:m[1]).padStart(2,"0"),d=(format==="dmy"?m[1]:m[2]).padStart(2,"0"),iso=y+"-"+mo+"-"+d;
 return Number.isFinite(Date.parse(iso))&&new Date(iso).toISOString().slice(0,10)===iso?iso:undefined;
}
export function parseTransportAdvisories(html:string,source:AdvisorySource):Advisory[]{
 const rows=[...html.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr\s*>/gi)].map(m=>[...m[1].matchAll(/<t[dh]\b[^>]*>([\s\S]*?)<\/t[dh]\s*>/gi)].map(c=>plain(c[1])));
 let recognized=false;const items:Advisory[]=[];
 for(const cells of rows){
  const all=cells.join(" ");
  if(source==="easa"&&/issue date/i.test(all)&&/valid until/i.test(all)&&/subject/i.test(all))recognized=true;
  if(source==="marad"&&/effective date/i.test(all)&&/expire date/i.test(all)&&/status/i.test(all))recognized=true;
  if(source==="easa"){
   const [start,revision,expiry,...subjectParts]=cells;const subject=subjectParts.join(" ");
   if(!start||!expiry||!/(?:^|\s)Active(?:\s|$)/i.test(subject)||/\b(?:withdrawn|cancelled|inactive|superseded)\b/i.test(subject))continue;
   const issued=date(start,"dmy"),revised=date(revision??"","dmy"),until=date(expiry,"dmy");
   const id=subject.match(/\b(?:CZIB[ -]*)?\d{4}-\d{2}(?:\s*-?R\d+)?\b/i)?.[0].replace(/\s+/g,"")??null,region=regionFor(subject);
   if(issued&&until&&id&&region&&issued<=until&&(!revised||(issued<=revised&&revised<=until)))items.push({source,id,region,issued,revised,until});
  }else{
   const [title,status,start,expiry]=cells;if(!title||status?.toLowerCase()!=="active"||!start||!expiry)continue;
   const issued=date(start,"mdy"),until=date(expiry,"mdy"),id=title.match(/^\d{4}-\d{3}[A-Z]?\b/i)?.[0],region=regionFor(title);
   if(issued&&until&&id&&region&&issued<=until)items.push({source,id,region,issued,until});
  }
 }
 if(!recognized||!items.length)throw new Error("No recognised regional advisory rows; source format or coverage may have changed");
 return [...new Map(items.map(i=>[i.id,i])).values()];
}
// Dated source-list observations verified 27 Dec 2026. Only shown as historical fallback,
// never as confirmation of present validity when the provider cannot be reached.
export const snapshotDate="2026-12-27";
const a=(id:string,region:string,issued:string,revised:string,until="2027-01-31"):Advisory=>({source:"easa",id,region,issued,revised,until});
const m=(id:string,region:string,issued:string,until:string):Advisory=>({source:"marad",id,region,issued,until});
export const retainedAdvisories:Advisory[]=[
 a("CZIB-2026-09-R2","Saudi Arabia","2026-09-30","2026-11-16"),
 a("CZIB-2026-08-R4","Jordan","2026-07-22","2026-11-16"),
 a("CZIB-2026-07R4","Persian Gulf / Gulf of Oman","2026-07-14","2026-11-16"),
 a("CZIB-2026-06-R3","Lebanon","2026-07-08","2026-11-16"),
 a("CZIB-2026-05-R3","Iraq","2026-07-08","2026-11-16"),
 a("CZIB-2026-04-R3","Iran","2026-07-08","2026-11-16"),
 a("2025-01R3","Russia","2025-01-09","2026-07-24"),
 a("CZIB-2023-01R8","Sudan","2023-04-26","2026-07-24"),
 a("CZIB-2022-01R14","Ukraine","2022-02-24","2026-07-24"),
 a("CZIB-2018-02R21","Pakistan","2018-01-10","2026-07-24"),
 a("CZIB-2017-08R19","Afghanistan","2017-10-17","2026-07-24"),
 a("CZIB-2017-07R20","Yemen","2017-08-31","2026-09-30","2027-04-30"),
 a("CZIB-2017-01R21","Mali","2017-03-31","2026-09-30","2027-04-30"),
 a("CZIB-2017-02R20","Libya","2017-03-31","2026-07-24"),
 a("CZIB-2017-03R21","Syria","2017-03-31","2026-11-16","2027-04-30"),
 a("CZIB-2017-05R20","Somalia","2017-03-31","2026-09-30","2027-04-30"),
 m("2026-017","Gulf of Guinea","2026-12-22","2027-06-20"),
 m("2026-016","Haiti / Caribbean","2026-12-16","2027-06-14"),
 m("2026-013","Red Sea / Gulf of Aden","2026-09-23","2027-03-22"),
 m("2026-012","Black Sea region","2026-09-23","2027-03-22"),
 m("2026-011","Persian Gulf / Gulf of Oman","2026-09-09","2027-03-08"),
 m("2026-010","Western Indian Ocean","2026-08-07","2027-02-04")
];
export function dateState(i:Advisory,today:string):"expired"|"pending"|"listed"{
 return i.until<today?"expired":i.issued>today||(i.revised&&i.revised>today)?"pending":"listed";
}
