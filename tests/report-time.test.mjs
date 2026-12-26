import test from "node:test";
import assert from "node:assert/strict";
import {reportTime} from "../lib/report-time.ts";
const now=Date.parse("2026-12-27T02:00:00Z");
test("exact source timestamps distinguish report time from discovery, with relative age",()=>{
 assert.equal(reportTime("2026-12-27T01:40:00Z","indexed",now).relative,"20 minutes ago");
 assert.equal(reportTime("2026-12-27T01:00:00Z","published",now).relative,"1 hour ago");
 assert.equal(reportTime("2026-12-24T01:30:00Z","published",now).relative,"3 days ago");
 assert.match(reportTime("2026-12-27T01:40:00Z","indexed",now).absolute,/01:40 UTC/);
 assert.equal(reportTime("2026-12-27T01:40:00Z","indexed",now).label,"Indexed");
});
test("date-only reports never fabricate a midnight publication time or hourly age",()=>{
 const t=reportTime("2026-12-26T00:00:00Z","reviewed",now);
 assert.equal(t.dateOnly,true);assert.equal(t.relative,"1 day ago");assert.match(t.absolute,/time not supplied/);
 assert.equal(reportTime("2026-12-27T00:00:00Z","published",now).dateOnly,false);
 assert.equal(reportTime("bad","reported",now).valid,false);
});
