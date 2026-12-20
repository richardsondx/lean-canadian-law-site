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

import { liftOverlay, snapshotReport } from "../lib/coverage-pair.mjs";

test("a delayed replay cannot reopen a merged lift or erase another claim", () => {
  const snapshot = {...feed, federalPicture: {layers: {}, blockStages: {a:"prose-encoded"}}};
  const fresh = {...feed, federalPicture: {
    blockStages: {a:"logic-lifted", b:"prose-encoded"},
    blockLiftClaims: {a:{state:"lifted",liftPr:7}, b:{state:"claimed",claimant:"holder"}},
  }};
  const picture = liftOverlay(snapshot, fresh);
  assert.equal(picture.blockStages.a, "logic-lifted");
  assert.equal(picture.blockLiftClaims.a.liftPr, 7);
  assert.equal(picture.layers.lifting.blocksLiftClaimed, 1);
  assert.equal(picture.layers.lifting.blocksLifted, 1);
  assert.equal(liftOverlay(snapshot, {...fresh, blocks: []}), snapshot.federalPicture);
});

test("build can include a new untargeted block while live work stays gated", () => {
  const r = {...report, checks: [{block:"a"}], totals: {...report.totals, bindings:1}};
  const f = {...feed, blocksSummary:{done:3, rulesWritten:7},
    blocks:[...feed.blocks, {id:"c",status:"done",rules:4}]};
  assert.throws(() => validatePair(f,r));
  assert.throws(() => snapshotReport(f,r,{proof:{block:"c"}}));
  const built = snapshotReport(f,r,{proof:{block:"a"}});
  assert.equal(built.blocks[2].verified,0);
  assert.equal(built.totals.verified,2);
  assert.equal(r.blocks.length,2);
});

import { consistentLifts } from "../lib/coverage-pair.mjs";
test("Logic can advance independently only with complete matching stage counts", () => {
  const picture = {
    layers: {coverage: {blocksDone: 2}, lifting: {blocksLifted: 1, blocksLiftClaimed: 1, bilingualVerified: 0}},
    blockStages: {a:"logic-lifted", b:"prose-encoded"},
    blockLiftClaims: {b:{state:"claimed"}},
  };
  const data = {...feed, federalPicture: picture};
  assert.equal(consistentLifts(data), true);
  picture.layers.lifting.blocksLifted = 2;
  assert.equal(consistentLifts(data), false);
  picture.layers.lifting.blocksLifted = 1;
  delete picture.blockStages.b;
  assert.equal(consistentLifts(data), false);
});
