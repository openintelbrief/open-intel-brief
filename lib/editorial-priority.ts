// Editorial importance and evidence strength are separate from GAL/NAL and incident consequence ratings.
export type EditorialSignificance="critical"|"high"|"moderate"|"low"|"unassessed";
export type EditorialEvidenceConfidence="confirmed"|"high"|"moderate"|"low";
export const significanceLabels:Record<EditorialSignificance,string>={critical:"Critical",high:"High",moderate:"Moderate",low:"Low",unassessed:"Not assessed"};
export const evidenceConfidenceLabels:Record<EditorialEvidenceConfidence,string>={confirmed:"Confirmed",high:"High",moderate:"Moderate",low:"Low"};
const significanceRank:Record<EditorialSignificance,number>={critical:4,high:3,moderate:2,low:1,unassessed:0};
const confidenceRank:Record<EditorialEvidenceConfidence,number>={confirmed:4,high:3,moderate:2,low:1};
type PriorityItem={id:string;reviewed:boolean;date:string;significance?:EditorialSignificance;evidenceConfidence?:EditorialEvidenceConfidence;developmentKey?:string;editorialLeadUntil?:string;countries:string[];url:string;summary:string;why:string};
const significanceValue=(i:PriorityItem)=>i.reviewed?significanceRank[i.significance??"unassessed"]??0:0;
const confidenceValue=(i:PriorityItem)=>i.reviewed&&i.evidenceConfidence?confidenceRank[i.evidenceConfidence]??0:0;
function compareTier(a:PriorityItem,b:PriorityItem){return significanceValue(b)-significanceValue(a)||confidenceValue(b)-confidenceValue(a);}
export function compareEditorialPriority(a:PriorityItem,b:PriorityItem){return Number(b.reviewed)-Number(a.reviewed)||compareTier(a,b)||Date.parse(b.date)-Date.parse(a.date)||a.id.localeCompare(b.id);}
export function selectGlobalDevelopments<T extends PriorityItem>(items:T[],now:number):T[]{
 const candidates=items.filter(i=>i.reviewed&&i.url&&i.summary.trim()&&i.why.trim()&&significanceValue(i)>=2&&confidenceValue(i)>=2&&Date.parse(i.date)<=now&&Date.parse(i.date)>=now-7*86400000).sort(compareEditorialPriority);
 const picked:T[]=[];const seenCountries=new Set<string>(),seenDevelopments=new Set<string>(),seenIds=new Set<string>();
 while(candidates.length&&picked.length<3){
  const eligible=candidates.filter(i=>!seenIds.has(i.id)&&(!i.developmentKey||!seenDevelopments.has(i.developmentKey)));
  if(!eligible.length)break;
  const leading=eligible[0];
  // Geographic diversity can break a tie within the same significance/confidence tier, never demote a stronger tier.
  // A time-limited editorial lead applies only to eligible, critical, high-confidence reporting.
  const lead=picked.length===0?eligible.find(i=>i.significance==="critical"&&confidenceValue(i)>=3&&!!i.editorialLeadUntil&&Date.parse(i.editorialLeadUntil)>now):undefined;
  const next=lead??eligible.find(i=>compareTier(i,leading)===0&&i.countries.length>0&&i.countries.every(c=>!seenCountries.has(c)))??leading;
  picked.push(next);seenIds.add(next.id);if(next.developmentKey)seenDevelopments.add(next.developmentKey);next.countries.forEach(c=>seenCountries.add(c));
  candidates.splice(candidates.indexOf(next),1);
 }
 return picked;
}
