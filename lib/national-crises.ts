import type {AlertEvidence} from "./alert.ts";
// Editorial NAL assessments of the UN OCHA 23 Dec 2026 humanitarian update.
// Scope is national humanitarian consequence, not tactical conflict reporting or a government warning.
const source="UN OCHA · humanitarian update, 23 Dec 2026";
const url="https://www.unocha.org/news/todays-top-news-haiti-occupied-palestinian-territory-sudan-ukraine-afghanistan-fiji";
const date="2026-12-23T00:00:00Z";
type NationalReview={code:string;domain:AlertEvidence["domain"];title:string;reason:string;level:3|4;override?:4};
const reviews:NationalReview[]=[
 {code:"UA",domain:"geopolitics",title:"Ukraine: widespread civilian service disruption during war",reason:"OCHA reports continuing humanitarian emergency, damaged civilian services and electricity interruptions in multiple regions and the capital. This supports a severe national crisis assessment without inferring operational details.",level:4,override:4},
 {code:"SD",domain:"geopolitics",title:"Sudan: escalating humanitarian crisis across multiple regions",reason:"OCHA reports worsening displacement, strained basic services, food insecurity and major assistance gaps across multiple regions. The broad humanitarian emergency supports a severe national assessment.",level:4,override:4},
 {code:"HT",domain:"civil",title:"Haiti: severe humanitarian needs and essential-service disruption",reason:"OCHA reports a new displacement and service-access crisis on top of widespread displacement and emergency hunger nationally. The cumulative humanitarian consequences support a severe national assessment.",level:4,override:4},
 {code:"PS",domain:"geopolitics",title:"Palestinian territories: continuing humanitarian emergency",reason:"OCHA describes serious displacement and livelihood pressures in the West Bank and sustained shortages, winter-related needs and humanitarian-service risks in Gaza. The broad humanitarian emergency supports a severe national assessment.",level:4,override:4},
 {code:"AF",domain:"geopolitics",title:"Afghanistan: continuing humanitarian and conflict pressures",reason:"OCHA describes recurring hostilities, poverty, winter-related needs and constrained essential services. The update warrants an elevated assessment but does not independently establish a new nationwide systemic breakdown.",level:3},
 {code:"FJ",domain:"infrastructure",title:"Fiji: drought and essential service shortages",reason:"OCHA reports a national disaster declaration, water shortages and relief funding to support affected communities. Elevated disruption is documented; nationwide systemic service failure is not established.",level:3},
];
export const nationalCrisisEvidence:AlertEvidence[]=reviews.map(r=>({id:"ocha-national-"+r.code+"-20261223",domain:r.domain,level:r.level,countryLevel:r.level,nationalOnly:true,reason:r.reason,date,title:r.title,source,url,countries:[r.code],reviewed:true,...(r.override?{systemicApproved:true,nationalOverride:r.override}:{})}));
