import type {BriefItem} from "@/lib/brief";
import {calculateAlert,getAlertEvidence} from "@/lib/alert";
import {countries} from "@/lib/countries";
import WorldMapClient from "./WorldMapClient";

// Use the same reviewed-evidence NAL calculation and assessment time as each country dashboard.
export default function WorldMap({items=[],asOf}:{items?:BriefItem[];asOf?:string}){
 const now=asOf?Date.parse(asOf):Date.now();
 const evidence=getAlertEvidence();
 const nationalLevels=Object.fromEntries(countries.map(c=>[c.code,calculateAlert(evidence,now,c.code).level]));
 return <WorldMapClient items={items} asOf={asOf} nationalLevels={nationalLevels}/>;
}
