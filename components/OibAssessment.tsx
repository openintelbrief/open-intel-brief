import {Check} from "lucide-react";
import {hasOibAssessment,type AssessmentCandidate} from "@/lib/oib-assessment";
export function AssessmentComplete({item}:{item:AssessmentCandidate}){
 return hasOibAssessment(item)?<span className="editorial-label editorial-assessment-complete"><Check size={12} strokeWidth={2.5} aria-hidden="true"/>OIB Assessment complete</span>:null;
}
export function AssessmentText({item}:{item:AssessmentCandidate}){
 if(hasOibAssessment(item))return <div className="oib-assessment"><strong className="oib-assessment-heading">OIB Assessment</strong><p>{item.why}</p></div>;
 const pending=item.reviewed===false||item.status==="Verification Pending"||/verification pending/i.test((item.title??"")+" "+(item.confidence??""));
 return <p><b>{pending?"Monitoring context:":"Why it matters:"}</b> {item.why}</p>;
}
