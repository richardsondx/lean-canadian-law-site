// Run after npm run build. Check every exported task and its agent entry point.
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";

const read = file => readFileSync(file, "utf8");
const snapshot = JSON.parse(read("data/coverage-snapshot.json"));
const { blocks, federalPicture } = snapshot.registry;
const counts = { lifted: 0, reuse: 0, other: 0, waiting: 0 };
assert.doesNotMatch(read("out/index.html"), /Why coverage fell|logic-notice/);
for (const b of blocks) {
  const base = "out/b/" + b.id;
  const page = read(base + "/lift/index.html").split("</main>")[0];
  const brief = read(base + "/lift.txt");
  assert.doesNotMatch(page, /Layer 2 rules and reviews|activity-timeline/, b.id);
  if (b.status !== "done") {
    assert.match(brief, /not open yet/, b.id);
    counts.waiting++;
    continue;
  }
  const stage = federalPicture.blockStages[b.id];
  if (stage === "logic-lifted" || stage === "bilingual-m3-verified") {
    assert.match(brief, /Do not claim/, b.id);
    assert.doesNotMatch(page, /Start with your agent|CLAIM BEFORE ANY LIFTING/, b.id);
    assert.match(page, /Logic lifted/, b.id);
    counts.lifted++;
    continue;
  }
  assert.match(brief, /semantic\/bindings.json/, b.id);
  assert.match(brief, /Check open lift PRs/, b.id);
  const proof = snapshot.coverage.find(r => r.block === b.id);
  if (!proof?.verified) {
    counts.other++;
    continue;
  }
  assert.ok(page.includes(proof.verified + "/" + proof.encoded + " rules verified"), b.id);
  assert.ok(snapshot.proofModules[b.id]?.length, b.id);
  for (const name of snapshot.proofModules[b.id]) {
    assert.ok(page.includes(snapshot.sha + "/" + name.replaceAll(".", "/") + ".lean"), b.id);
  }
  counts.reuse++;
}
console.log(counts);
