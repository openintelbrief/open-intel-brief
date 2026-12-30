import type {BriefItem} from "@/lib/brief";
import {calculateAlert,getAlertEvidence} from "@/lib/alert";
import {countries} from "@/lib/countries";
import WorldMapClient from "./WorldMapClient";

// Use the same reviewed-evidence NAL calculation and assessment time as each country dashboard.
export default function WorldMap({items=[],asOf}:{items?:BriefItem[];asOf?:string}){
 const now=asOf?Date.parse(asOf):Date.now();
 const evidence=getAlertEvidence();
 const assessments=countries.map(c=>({code:c.code,assessment:calculateAlert(evidence,now,c.code)}));
 const nationalLevels=Object.fromEntries(assessments.map(({code,assessment})=>[code,assessment.level]));
 const nationalBasis=Object.fromEntries(assessments.map(({code,assessment})=>[code,assessment.level===null?"Insufficient eligible evidence":assessment.confidence]));
 return <WorldMapClient items={items} asOf={asOf} nationalLevels={nationalLevels} nationalBasis={nationalBasis}/>;
}
