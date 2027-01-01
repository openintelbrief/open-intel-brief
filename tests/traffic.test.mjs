import assert from "node:assert/strict";
import test from "node:test";
import {classifyTraffic,eligibleDocument,validTrafficBucket,trafficDay} from "../lib/traffic-model.ts";
import {trafficSummary,trafficReportHtml} from "../lib/traffic-report.ts";
const url=(p="")=>new URL("https://www.openintelbrief.com/"+p);
const browser=new Headers({"accept":"text/html,application/xhtml+xml","user-agent":"Mozilla/5.0 Mobile Safari","sec-fetch-dest":"document"});
test("paid Meta UTMs categorise without storing identifiers or arbitrary campaign values",()=>{
 const b=classifyTraffic(url("?utm_source=ig&utm_medium=paid_social&utm_campaign=oib_taiwan&fbclid=SECRET&email=alice@example.com"),"https://l.facebook.com/l.php?u=secret");
 assert.deepEqual(b,{section:"home",source:"instagram",medium:"paid",campaign:"taiwan"});
 assert.ok(validTrafficBucket(b));
 assert.ok(!JSON.stringify(b).includes("SECRET"));
 assert.equal(classifyTraffic(url("?utm_source=facebook&utm_medium=cpc&utm_campaign=private_user_name"),null).campaign,"other");
});
test("unlabelled social clicks not misclassified as paid",()=>{
 assert.equal(classifyTraffic(url("?fbclid=private"),null).medium,"unknown");
 assert.equal(classifyTraffic(url("?fbclid=private"),null).source,"meta");
 assert.equal(classifyTraffic(url(),"https://l.instagram.com/").source,"instagram");
 assert.equal(classifyTraffic(url(),"https://www.openintelbrief.com/").source,"internal");
 assert.equal(classifyTraffic(url(),"https://facebook.com.evil.example").source,"other-referral");
});
test("only recognised page groups and actual browser document requests qualify",()=>{
 assert.equal(classifyTraffic(url("api/traffic"),null),null);
 assert.equal(classifyTraffic(url("countries/au?q=anything"),null).section,"countries");
 assert.ok(eligibleDocument("GET",browser));
 assert.ok(!eligibleDocument("POST",browser));
 for(const [k,v] of [["sec-purpose","prefetch"],["next-router-prefetch","1"],["rsc","1"],["user-agent","facebookexternalhit"],["sec-fetch-dest","iframe"]]){
  const headers=new Headers(browser);headers.set(k,v);assert.ok(!eligibleDocument("GET",headers),k);
 }
 assert.ok(!validTrafficBucket({source:"facebook",medium:"paid",campaign:"website",section:"home",id:"secret"}));
 assert.ok(!validTrafficBucket({source:"facebook",medium:"paid",campaign:"secret-user",section:"home"}));
});
test("Sydney day rolls over at local midnight",()=>{
 assert.equal(trafficDay(new Date("2026-12-31T13:00:00Z")),"2027-01-01");
 assert.equal(trafficDay(new Date("2026-12-31T12:59:59Z")),"2026-12-31");
});
test("report distinguishes internal page requests from arrivals and tagged paid",()=>{
 const base={day:"2027-01-01",section:"home",campaign:"website"};
 const rows=[{...base,source:"facebook",medium:"paid",requests:15},{...base,source:"instagram",medium:"unknown",requests:7},{...base,source:"internal",medium:"internal",requests:4}];
 const s=trafficSummary(rows);
 assert.equal(s.requests,26);assert.equal(s.estimatedArrivals,22);assert.equal(s.taggedPaidArrivals,15);assert.equal(s.internalRequests,4);
 assert.match(trafficReportHtml(rows,7),/Tagged paid arrivals/);
});
