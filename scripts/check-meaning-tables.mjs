// node scripts/check-meaning-tables.mjs [tables.json] [semantic/coverage.json]
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = path => JSON.parse(readFileSync(path, "utf8"));
const tables = read(process.argv[2] ?? "public/meaning-tables.json");
const checks = process.argv[3] && new Map(read(process.argv[3]).checks
  .filter(c => c.verdict === "VERIFIED").map(c => [c.semantic_id, c]));
const ids = new Set();
const blocks = new Set(tables.blocks.map(b => b.id));
const counts = new Map();
for (const row of [...tables.rules, ...tables.readings]) {
  assert(!ids.has(row.id));
  ids.add(row.id);
  assert(blocks.has(row.block));
  assert(row.kind && row.provision && typeof row.actor === "string",row.id);
  assert(Array.isArray(row.context) && row.context.length <= 12, row.id);
  assert(Array.isArray(row.missing) && row.missing.every(v=>typeof v==="string" && v),row.id);
  const seen = new Set([row.rule]);
  for (const c of row.context) {
    assert(!seen.has(c.rule),row.id);
    seen.add(c.rule);
    assert.equal(c.rule.split("-")[0],row.rule.split("-")[0],row.id);
    assert(Array.isArray(c.criteria) && c.criteria.every(f=>typeof f==="string"), row.id);
    assert(c.text && c.relation && c.provision && typeof c.via==="string",row.id);
    assert.match(c.source,/^(CaLaw\/)?Rules\/\w+\.lean#L\d+$/);
  }
  assert(row.labels.length <= 10);
  assert(row.labels.every(label => typeof label === "string" && label.trim()));
  assert(!row.title.endsWith("\\"), row.id);
  assert.equal(new Set(row.labels).size, row.labels.length, row.id);
  assert.equal(row.phrases.length, row.labels.length, row.id);
  for (const phrase of row.phrases) assert(row.title.includes(phrase), row.id);
  if (tables.rules.includes(row)) {
    assert(row.labels.length);
    assert.match(row.bits, /^[01]+$/);
    assert.equal(row.bits.length, 2 ** row.labels.length);
    assert.match(row.source, /^CaLaw\/Semantics\/\w+\.lean#L\d+$/);
  } else {
    assert.equal(row.bits, "");
    assert.equal(row.labels.length, 0);
    assert.match(row.source, /^(CaLaw\/)?Rules\/\w+\.lean#L\d+$/);
  }
  if (checks) {
    assert.equal(checks.get(row.id)?.block, row.block);
    assert.equal(checks.get(row.id)?.rule, row.rule);
  }
  counts.set(row.block, (counts.get(row.block) ?? 0) + 1);
}
for (const [id, count] of counts) assert(count <= tables.verified[id], id);
assert(ids.size);
for (const [block, count] of Object.entries(tables.verified))
  assert.equal(counts.get(block) ?? 0, count, block);
console.log(tables.rules.length, "runnable rules and", tables.readings.length, "reading guides");
