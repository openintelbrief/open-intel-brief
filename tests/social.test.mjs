import {test} from "node:test";
import assert from "node:assert/strict";
import {parseAccounts,makeQuery,parsePosts,xSearchLink} from "../lib/social.ts";
test("handles allowlist rejects injected search syntax and deduplicates",()=>{
 assert.deepEqual(parseAccounts("@Good,good, fooOR:bar, Other_2"),["good","other_2"]);
 assert.equal(makeQuery(["good","other_2"]),"(from:good OR from:other_2) -is:retweet -is:reply");
});
test("only valid public post references, unique timestamps, no sensitive or copied text",()=>{
 const payload={data:[{id:"123",author_id:"1",created_at:"2026-12-26T01:00:00Z",text:"not returned"},{id:"123",author_id:"1",created_at:"2026-12-26T01:00:00Z"},{id:"456",author_id:"1",created_at:"2026-12-26T02:00:00Z",possibly_sensitive:true},{id:"invalid",author_id:"1",created_at:"2026-12-26T03:00:00Z"}],includes:{users:[{id:"1",username:"test_source",name:"Source"}]}};
 const results=parsePosts(payload);assert.equal(results.length,1);assert.equal(results[0].url,"https://x.com/test_source/status/123");assert.ok(!("text" in results[0]));assert.deepEqual(parsePosts({}),[]);
 assert.equal(xSearchLink("oil supply"),"https://x.com/search?q=oil%20supply&f=live");
});
