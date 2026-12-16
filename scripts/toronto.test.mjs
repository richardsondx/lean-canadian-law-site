import test from "node:test";
import assert from "node:assert/strict";
import { displayDate, torontoDay } from "../lib/toronto.mjs";

test("Toronto midnight changes with daylight saving time", () => {
  for (const [day, hour] of [["03-08", 5], ["03-09", 4], ["11-01", 4], ["11-02", 5], ["12-16", 5]]) {
    const midnight = Date.parse("2026-" + day + "T0" + hour + ":00Z");
    assert.equal(torontoDay(new Date(midnight)), "2026-" + day);
    assert.notEqual(torontoDay(new Date(midnight - 1)), "2026-" + day);
  }
  assert.equal(torontoDay("2026-12-16T09:00:00+09:00"), "2026-12-15");
});

test("calendar dates stay on the same day in both languages", () => {
  for (const locale of ["en-CA", "fr-CA"]) {
    const options = { day: "numeric", month: "long" };
    assert.equal(displayDate("2026-12-15", locale, options),
      displayDate("2026-12-16T04:59:59Z", locale, options));
  }
});
