// Run after refreshing the federal reader or adding bilingual examples.
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const read = file => JSON.parse(readFileSync(file, "utf8"));
const blocks = read("data/coverage-snapshot.json").registry.blocks;
const entries = read("data/coverage-content.json");
const files = read("data/rule-files.json");
const sourceId = "pcmltfr-compliance-program";
const source = read("data/fintrac-source.json");
const localized = (v, key) => {
  for (const lang of ["en", "fr"]) assert(v?.[lang]?.trim(), key + " " + lang);
};
assert.deepEqual(new Set(files), new Set(blocks.filter(b => b.status === "done").map(b => b.id)));
assert.equal(files.length, new Set(files).size);
for (const b of blocks) {
  const entry = entries[b.id];
  if (!files.includes(b.id)) {
    assert.equal(b.id, sourceId);
    for (const lang of ["en", "fr"]) {
      assert.equal(source.sections["156"][lang].length, 15);
      assert.equal(source.sections["157"][lang].length, 5);
    }
    assert.equal(entry.rule, "source-156-4");
  } else {
    const rows = read("public/rules/" + b.id + ".json");
    assert.equal(rows.length, b.rules, b.id);
    assert.equal(new Set(rows.map(r => r.id)).size, rows.length, b.id);
    if (entry) {
      assert.equal(rows.find(r => r.id === entry.rule)?.provision, entry.provision, b.id);
    }
  }
  if (!entry) continue; // The original hand-built labs have their own components.
  localized(entry.story.title, b.id);
  localized(entry.story.text, b.id);
  if (!entry.cases) continue;
  localized(entry.question, b.id);
  assert(entry.cases.length >= 2, b.id);
  for (const field of ["facts", "outcome"]) {
    for (const c of entry.cases) localized(c[field], b.id);
    for (const lang of ["en", "fr"]) {
      assert.equal(new Set(entry.cases.map(c => c[field][lang])).size, entry.cases.length, b.id);
    }
  }
}
console.log(blocks.length, "readable blocks,", files.length, "with rules,", Object.keys(entries).length, "data-driven stories");
