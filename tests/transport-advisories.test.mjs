import test from "node:test";
import assert from "node:assert/strict";
import {parseTransportAdvisories,dateState,retainedAdvisories} from "../lib/transport-advisories.ts";
const table=rows=>"<table>"+rows.map(row=>"<tr>"+row.map(c=>"<td>"+c+"</td>").join("")+"</tr>").join("")+"</table>";
test("EASA parses active dated entries only, without operational text",()=>{
 const items=parseTransportAdvisories(table([["Issue date","Revision date","Valid until","Subject/CZIB number"],["14/07/2026","16/11/2026","31/01/2027","<a>Airspace of the Persian Gulf and Gulf of Oman</a> CZIB-2026-07R4 <b>Active</b>"],["01/01/2026","N/A","31/12/2026","Airspace of Iran 2026-01 Withdrawn"]]),"easa");
 assert.equal(items.length,1);assert.equal(items[0].region,"Persian Gulf / Gulf of Oman");assert.equal(items[0].until,"2027-01-31");
 assert.equal(dateState(items[0],"2027-02-01"),"expired");
});
test("MARAD excludes cancelled and nonregional notices",()=>{
 const items=parseTransportAdvisories(table([["Title","Status","Effective Date","Expire Date"],["2026-012-Black Sea and Sea of Azov","Active","09/23/2026","03/22/2027"],["2026-003-Black Sea","Cancelled","02/27/2026","08/27/2026"],["2026-015-Global","Active","10/21/2026","04/19/2027"]]),"marad");
 assert.equal(items.length,1);assert.equal(items[0].region,"Black Sea region");assert.equal(dateState(items[0],"2026-09-22"),"pending");
});
test("HTML failures cannot masquerade as no active advisories",()=>assert.throws(()=>parseTransportAdvisories("<html>Unavailable</html>","easa")));
test("retained snapshot has unique source IDs and valid dates",()=>{assert.equal(new Set(retainedAdvisories.map(i=>i.source+i.id)).size,retainedAdvisories.length);assert.ok(retainedAdvisories.every(i=>dateState(i,"2026-12-27")==="listed"));});
