import type {BriefItem} from "@/lib/brief";
import {AssessmentComplete} from "@/components/OibAssessment";
import {significanceLabels,evidenceConfidenceLabels} from "@/lib/editorial-priority";
export default function EditorialLabels({item}:{item:Pick<BriefItem,"reviewed"|"significance"|"evidenceConfidence">&Partial<Pick<BriefItem,"why"|"title"|"confidence">>}){
 if(!item.reviewed)return null;
 const significance=item.significance??"unassessed";
 const pending=/\bverification pending\b/i.test((item.title??"")+" "+(item.confidence??""));
 const evidence=pending?"Verification Pending":item.evidenceConfidence?evidenceConfidenceLabels[item.evidenceConfidence]:"Not assessed";
 return <span className="editorial-labels"><span className={"editorial-label editorial-significance-"+significance}>Significance: {significanceLabels[significance]}</span><AssessmentComplete item={item}/><span className="editorial-label editorial-evidence">Evidence confidence: {evidence}</span></span>;
}
