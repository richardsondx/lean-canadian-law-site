import assert from "node:assert/strict";
import { unlocked } from "../lib/building.mjs";
import { readFileSync } from "node:fs";
const { tasks } = JSON.parse(readFileSync("data/building.json"));
const verified = new Set(tasks.map((t) => t.id));
const can = (id) =>
  unlocked(
    tasks.find((t) => t.id === id),
    tasks,
    verified,
  );
assert.equal(verified.size, 19);
assert(!can("cal-land-use-1p2007"));
assert(can("tor-zoning-height-setbacks"));
verified.delete("ott-building-permits");
assert(!can("ott-zoning-2008-250"));
assert(can("tor-zoning-height-setbacks"));
verified.delete("tor-obc-part3-inherited");
assert(!can("tor-zoning-height-setbacks"));
assert(!can("tor-dc-ch415"));
verified.delete("nbc-part3-fire-protection");
assert(!can("tor-ch363-building-permits"));
assert(can("nbc-part3-fire-protection"));
