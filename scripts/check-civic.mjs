// Run after npm run build. Validate the snapshot against the exported routes.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";

const json = file => JSON.parse(readFileSync(file, "utf8"));
const { blocks, blocksSummary, jurisdictions } = json("data/progress.json");
const files = json("data/rule-files.json");
const check = route => assert(existsSync("out/" + route + "index.html"), route);
for (const page of ["", "about/", "statutes/", "explore/", "audit/", "contribute/", "library/", "sponsors/"]) check(page);
assert(!existsSync("out/stats/index.html"));
assert.equal(blocks.length, blocksSummary.total);
for (const block of blocks) {
  for (const action of ["", "write/", "judge/", "lift/"]) check("b/" + block.id + "/" + action);
  if (block.status === "done") assert(files.includes(block.id), block.id);
}
for (const {slug} of jurisdictions) check("jurisdictions/" + slug + "/");
for (const id of files) {
  const rows = json("out/rules/" + id + ".json");
  assert(rows.length && rows.every(r => r.id && r.statement && Array.isArray(r.conditions) && Array.isArray(r.overrides)), id);
}
console.log("Checked", blocks.length, "blocks,", files.length, "rule files and", jurisdictions.length, "jurisdictions.");
const codes = new Set(json("data/acts.json").map(a => a.code));
for(const [source, edges] of Object.entries(json("data/connections.json"))) {
  assert(codes.has(source), source);
  for(const [target,n] of Object.entries(edges)) assert(codes.has(target) && target!==source && n>0,source+" → "+target);
}
for(const [id,topics] of Object.entries(json("data/paths.json"))) {
  const rules=json("out/rules/"+id+".json");
  for(const [section] of topics) assert(rules.some(r=>r.provision===section || r.provision.split("(")[0]===section),id+" § "+section);
}
