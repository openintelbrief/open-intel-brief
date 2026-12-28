import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
test("homepage wire is first unless an extreme current warning takes precedence",()=>{
 const page=read("app/page.tsx"),stack=read("components/HomePriorityStack.tsx"),warning=read("components/NationalWarningBanner.tsx");
 assert.match(page,/<HomePriorityStack><IntelWire /);
 assert.equal((page.match(/<IntelWire /g)||[]).length,1);
 assert.ok(page.indexOf("</HomePriorityStack>")<page.indexOf("<GlobalDevelopments "));
 assert.doesNotMatch(page,/Geopolitical, economic and infrastructure intelligence/);
 assert.match(stack,/critical\?\[warnings,wire\]:\[wire,warnings\]/);
 assert.match(warning,/severity==="Extreme"/);
 assert.match(warning,/onPriorityChange/);
 assert.match(read("components/Shell.tsx"),/"GLOBAL"/);
});