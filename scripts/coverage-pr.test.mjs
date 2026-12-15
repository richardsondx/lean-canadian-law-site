// node --experimental-strip-types --test scripts/coverage-pr.test.mjs
import assert from "node:assert/strict";
import test from "node:test";
import { coveragePr } from "../lib/coverage-pr.ts";

const live = {
  claimsByBlock: {}, prsByBlock: {}, claimHistory: {},
  judgingHistory: { "pilot-cc": [{ pr: null }, { pr: 9 }] },
};
const block = { id: "cc-parties-defences", status: "done" };

test("split blocks retain their rules PR until the claim history supplies it", () => {
  assert.deepEqual(coveragePr(live, block), { n: 893, check: false });
  const claimHistory = { [block.id]: [{ state: "completed", pr: 123 }] };
  assert.equal(coveragePr({ ...live, claimHistory }, block).n, 123);
});

test("direct commits use explicitly labelled checks only when recorded", () => {
  assert.deepEqual(coveragePr(live, { ...block, id: "pilot-cc" }), { n: 9, check: true });
  assert.equal(coveragePr(live, { ...block, id: "unknown" }).n, undefined);
});

test("active work uses the current submission, never a historical fallback", () => {
  const active = { ...block, status: "in-review" };
  assert.equal(coveragePr(live, active).n, undefined);
  assert.equal(coveragePr({ ...live, prsByBlock: { [block.id]: 321 } }, active).n, 321);
});
