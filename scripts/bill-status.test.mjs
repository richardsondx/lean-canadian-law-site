import { test } from "node:test";
import assert from "node:assert/strict";
import { classify } from "./bill-status.mjs";
const b = {
  Id: 13957880,
  NumberCode: "C-22",
  ReceivedRoyalAssent: false,
  LatestBillEventDateTime: "2026-12-14T18:00:00",
  StatusId: 356,
  LatestBillEventEventTypeId: 60141,
};
test("distinct status, new event, assent and malformed data", () => {
  assert.equal(classify([b]), "snapshot");
  assert.equal(classify([{ ...b, StatusId: 357 }]), "changed");
  assert.equal(
    classify([{ ...b, LatestBillEventDateTime: "2026-12-18" }]),
    "changed",
  );
  assert.equal(classify([{ ...b, ReceivedRoyalAssent: true }]), "assented");
  assert.throws(() => classify([]));
});
