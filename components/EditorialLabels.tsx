import type {BriefItem} from "@/lib/brief";
import {significanceLabels,evidenceConfidenceLabels} from "@/lib/editorial-priority";
export default function EditorialLabels({item}:{item:Pick<BriefItem,"reviewed"|"significance"|"evidenceConfidence">}){
 if(!item.reviewed)return null;
 const significance=item.significance??"unassessed";
 return <span className="editorial-labels"><span className={"editorial-label editorial-significance-"+significance}>Significance: {significanceLabels[significance]}</span><span className="editorial-label editorial-evidence">Evidence confidence: {item.evidenceConfidence?evidenceConfidenceLabels[item.evidenceConfidence]:"Not assessed"}</span></span>;
}
