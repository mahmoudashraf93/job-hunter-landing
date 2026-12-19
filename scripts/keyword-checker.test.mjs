import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { readFileSync } from "node:fs";

const js = readFileSync("tools/resume-keyword-checker/tool.js", "utf8");
const compare = vm.runInNewContext(js + "\ncompare");
const check = (...args) => structuredClone(compare(...args));

test("matches specific phrases and technical words without matching substrings", () => {
  assert.deepEqual(check("C++, C#, Java, .NET, SQL, account management",
    "JavaScript, C#, .net, MySQL and Account-management", "C++, c#, Java, .NET, SQL, account management, Excel, SQL"),
    { found: ["c#", ".net", "account management"], review: ["c++", "java", "sql"], outside: ["excel"] });
});
test("automatic selection deduplicates repeated words and prioritizes frequency", () => {
  assert.deepEqual(check("Work with Excel, café SQL and SQL", "SQL", ""),
    { found: ["sql"], review: ["excel", "café"], outside: [] });
  assert.equal(check(Array.from({length: 100}, (_,i) => "term" + i).join(" "), "x", "").review.length, 24);
});
test("no accidental matches when both inputs contain only fillers", () => {
  assert.deepEqual(check("the and a", "a", ""), {found: [], review: [], outside: []});
});
