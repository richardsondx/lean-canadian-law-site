// After coverage-snapshot.mjs, export the matching law commit from a local clone.
// Usage: node scripts/refresh-reader.mjs ../lean-canadian-law
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import assert from "node:assert/strict";

const { sha, registry } = JSON.parse(readFileSync("data/coverage-snapshot.json"));
assert.match(sha, /^[a-f0-9]{40}$/);
const pilots = new Map([["pilot-cc", "C-46"], ["pilot-ita", "I-3.3"]]);
const output = new Map();
let total = 0;
for (const { id, status, rules } of registry.blocks) {
  if (status !== "done") continue;
  assert.match(id, /^[a-z0-9_-]+$/);
  const key = pilots.has(id) ? "f6" : id === "ita-cwb" ? "stage1-cwb" : id;
  const source = JSON.parse(execFileSync("git", ["-C", process.argv[2], "show",
    sha + ":results/" + key + "-rules.json"], { maxBuffer: 32 * 1024 * 1024 }));
  const rows = pilots.has(id) ? source[pilots.get(id)] : source.rules ?? source;
  assert(Array.isArray(rows) && rows.length && rows.length === rules, id);
  assert.equal(new Set(rows.map(r => r.id)).size, rules, id);
  output.set(id, rows.map(({id, provision, statement, quote, conditions, overrides}) => {
    assert([id, provision, statement].every(v => typeof v === "string" && v.trim()) &&
      typeof quote === "string" && Array.isArray(conditions) && Array.isArray(overrides), id);
    return {id, provision, statement, quote, conditions, overrides};
  }));
  total += rules;
}
// Validate the entire revision before replacing any published files.
for (const [id, rows] of output) {
  const path = "public/rules/" + id + ".json";
  if (existsSync(path) && JSON.stringify(JSON.parse(readFileSync(path))) === JSON.stringify(rows)) continue;
  writeFileSync(path, JSON.stringify(rows));
}
writeFileSync("data/rule-files.json", JSON.stringify([...output.keys()], null, 1) + "\n");
console.log(sha, output.size, "readable blocks,", total, "rules");
