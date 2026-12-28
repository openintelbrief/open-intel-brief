export type AssessmentCandidate={why?:string;reviewed?:boolean;status?:string;title?:string;confidence?:string};
export function hasOibAssessment(item:AssessmentCandidate):boolean{
 return (item.reviewed===true||item.status==="Verified"||item.status==="Source-reported")&&item.status!=="Verification Pending"&&!/verification pending/i.test((item.title??"")+" "+(item.confidence??""))&&/^OIB assesses\s+\S/.test(item.why??"");
}
