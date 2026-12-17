import test from "node:test";
import assert from "node:assert/strict";
import { validatePair } from "../lib/coverage-pair.mjs";

const feed = {
  generatedAt: "2026-12-17T00:00:00Z", meaningClaims: {},
  blocksSummary: {done: 2, rulesWritten: 3},
  blocks: [{id: "a", status: "done", rules: 2}, {id: "b", status: "done", rules: 1}],
};
const report = {
  schema: "calaw-semantic-coverage/2", totals: {verified: 2, encoded: 3},
  blocks: [{block: "a", verified: 2, encoded: 2}, {block: "b", verified: 0, encoded: 1}],
};
test("accept complete and untouched blocks", () => validatePair(feed, report));
for (const [name, mutate] of Object.entries({
  "swapped counts with equal totals": (_, r) => { r.blocks[0].block = "b"; r.blocks[1].block = "a"; },
  "duplicate block": (_, r) => { r.blocks[1].block = "a"; },
  "missing block": (_, r) => r.blocks.pop(),
  "invalid verified count": (_, r) => { r.blocks[0].verified = 3; },
  "wrong encoded total": (_, r) => { r.totals.encoded++; },
  "wrong verified total": (_, r) => { r.totals.verified++; },
  "malformed claim": f => { f.meaningClaims.a = {}; },
  "missing claims": f => { delete f.meaningClaims; },
})) {
  test("reject " + name, () => {
    const f = structuredClone(feed), r = structuredClone(report);
    mutate(f, r);
    assert.throws(() => validatePair(f, r));
  });
}
