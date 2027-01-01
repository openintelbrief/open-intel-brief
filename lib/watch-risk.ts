import {alertEvidenceWeight,alertWindowDays,getAlertEvidence,type AlertEvidence} from "./alert.ts";
import {conflicts} from "./conflicts.ts";
import {conflictContext} from "./situation-summary.ts";
import {alertLevels} from "./alert-levels.ts";
type Level=typeof alertLevels[number]["level"];
type Watch={id:string;label:string;href:string;group:"conflicts"|"topics";country?:string;ids?:string[];domains?:AlertEvidence["domain"][];national?:boolean};
const conflictIds:Record<string,string[]>={
 "cuba-us":["us-cu-strike-initial-20261228","us-cu-strike-announcement-20261228","us-cuba-tensions-20261224","us-cu-escalation-reuters-20261226","us-cu-escalation-afp-20261225","us-cu-pressure-20261226"],
 "russia-ukraine":["ocha-national-UA-20261223"],
 "iran-hormuz":["iran-oil-20261224","ir-regional-security-escalation-20270101"],
 sudan:["ocha-national-SD-20261223","sudan-aid-20261224","sd-et-tensions-20261226"],
 "sudan-ethiopia":["sd-et-tensions-20261226"],
 yemen:["yemen-saudi-20261226"],
 myanmar:["myanmar-context-20261226","mm-cn-diplomacy-20261226"],
 gaza:["ocha-national-PS-20261223"],
 drc:["drc-aid-20261224"]
};
const shortNames:Record<string,string>={"iran-hormuz":"Iran / Strait of Hormuz",gaza:"Israel / Palestine",drc:"DR Congo conflict"};
export const riskWatches:Watch[]=[
 ...conflicts.map(c=>({id:c.slug,label:shortNames[c.slug]??c.name,href:c.href,group:"conflicts" as const,country:c.code,ids:conflictIds[c.slug],national:true})),
 {id:"haiti",label:"Haiti crisis",href:"/countries/ht",country:"HT",group:"conflicts",ids:["ocha-national-HT-20261223"],national:true},
 {id:"afghanistan",label:"Afghanistan crisis",href:"/countries/af",country:"AF",group:"conflicts",ids:["ocha-national-AF-20261223"],national:true},
 {id:"geopolitics",label:"Geopolitical tensions",href:"/topics/geopolitical",group:"topics",domains:["geopolitics"]},
 {id:"military",label:"Military & conflicts",href:"/topics/military",group:"topics",ids:["ocha-national-UA-20261223","ocha-national-SD-20261223","ocha-national-PS-20261223","drc-aid-20261224","myanmar-context-20261226","yemen-saudi-20261226","sd-et-tensions-20261226","us-cu-strike-initial-20261228","us-cu-strike-announcement-20261228","ir-regional-security-escalation-20270101"],national:true},
 {id:"energy",label:"Energy security",href:"/topics/energy",group:"topics",domains:["energy"]},
 {id:"cyber",label:"Cyber incidents",href:"/topics/cyber",group:"topics",domains:["cyber"]},
 {id:"economy",label:"Economic stability",href:"/topics/economy",group:"topics",domains:["economy"]},
 {id:"civil",label:"Civil stability",href:"/topics/stability",group:"topics",domains:["civil"]},
 {id:"infrastructure",label:"Supply chains & disruption",href:"/incidents",group:"topics",domains:["infrastructure"]}
];
// This is a watch-specific assessment of retained OCHA context, not a new GAL input.
// Do not infer a new escalation from the Myanmar diplomatic report.
const myanmar=conflictContext.myanmar;
const contextEvidence:AlertEvidence[]=[{"id":"ir-regional-security-escalation-20270101","domain":"geopolitics","level":3,"countryLevel":3,"title":"Iran warns of retaliation; UK temporarily withdraws staff as regional tensions rise","reason":"Reuters and Axios report Iran's public retaliation warning and Britain's precautionary staff withdrawal amid ongoing regional conflict and shipping disruption. This supports an elevated watch; the later media claim of renewed US strikes is not independently confirmed.","date":"2027-01-01T22:29:03Z","source":"Reuters; Axios","url":"https://www.reuters.com/world/europe/iran-renews-threats-hit-global-economy-if-us-strikes-again-2027-01-01/","countries":["IR","US"],"reviewed":true},{id:"myanmar-context-20261226",domain:"geopolitics",level:3,countryLevel:3,title:"Myanmar humanitarian response plan",reason:"OCHA context describes ongoing conflict, displacement and constrained humanitarian access; significant humanitarian pressure warrants monitoring.",date:myanmar.date+"T00:00:00Z",source:myanmar.source,url:myanmar.url,countries:["MM"],reviewed:true,nationalOnly:true}];
export function watchRisk(watch:Watch,rows:AlertEvidence[],now:number){
 const eligible=rows.filter(e=>e.reviewed&&!e.baseline&&!!e.url&&Number.isFinite(Date.parse(e.date))&&Date.parse(e.date)<=now&&Date.parse(e.date)>=now-alertWindowDays*86400000&&(watch.national||!e.nationalOnly)&&(watch.ids?watch.ids.includes(e.id):watch.domains?.includes(e.domain)));
 const score=(e:AlertEvidence):Level=>{
   const scoped=watch.national?e.countryLevel??e.level:e.level;
   return Math.min(scoped,e.systemicApproved&&alertEvidenceWeight(e)===1?5:3) as Level;
 };
 // The strongest eligible assessed consequence determines the watch, not article volume.
 // Only officially supported, explicitly approved severe/critical evidence can exceed 3.
 const best=eligible.sort((a,b)=>score(b)-score(a)||alertEvidenceWeight(b)-alertEvidenceWeight(a)||b.date.localeCompare(a.date))[0];
 return {...watch,level:best?score(best):null,evidence:best?{reason:best.reason,source:best.source,date:best.date,url:best.url,sourceWeight:alertEvidenceWeight(best)}:null};
}
export function watchRiskOverview(now=Date.now()){
 const evidence=[...getAlertEvidence(),...contextEvidence];
 return riskWatches.map(w=>watchRisk(w,evidence,now));
}
