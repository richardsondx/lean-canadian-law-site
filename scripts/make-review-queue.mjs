#!/usr/bin/env node
// Generates data/review-queue.json from the site's data mirror of the
// block registry, data/rules-blocks.json. One live pull request per
// block: a block stands on the review queue while its registry status
// is "in-review", which is the state a block holds while its pull
// request waits for Steward's review. The queue is ordered first in,
// first out: the earliest recorded activity date stands first, since
// the mirror records no separate submission date. Holder is copied as
// recorded, through the same username mapping as the desk. The queue
// never invents a pull request: a block that is not in review is not
// on it. Deterministic: same inputs, same output.
// Run from the site root: node scripts/make-review-queue.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => JSON.parse(readFileSync(join(root, p), "utf8"));

const registry = read("data/rules-blocks.json");
const blocks = Array.isArray(registry) ? registry : registry.blocks;

// Same holder mapping as lib/data.ts holderUsername: the text before
// any parenthesis is the holder name; "project maintainers" is
// @richardsondx. Anything else is treated as a GitHub username only
// if it is a single bare word; otherwise no username is recorded.
function holderGithub(holder) {
  if (!holder) return null;
  const base = holder.split("(")[0].trim().toLowerCase();
  if (base === "project maintainers") return "richardsondx";
  if (/^[a-z0-9-]+$/.test(base) && !base.includes(" ")) return base;
  return null;
}

const items = blocks
  .filter((b) => b.status === "in-review")
  .map((b) => ({
    id: b.id,
    title: b.title,
    holder: b.holder || null,
    holderGithub: holderGithub(b.holder),
    sinceDate: b.updated || null,
  }))
  .sort((a, b) => {
    if (a.sinceDate === b.sinceDate) return a.id < b.id ? -1 : 1;
    if (a.sinceDate === null) return 1;
    if (b.sinceDate === null) return -1;
    return a.sinceDate < b.sinceDate ? -1 : 1;
  });

const out = {
  note:
    "Pull requests waiting for Steward's review, derived from data/rules-blocks.json by scripts/make-review-queue.mjs. A block is on the queue while its registry status is in-review: one live pull request per block, reviewed first in, first out in submission order once it passes the mechanical gate. The mirror records no pull request of its own and no submission date, so the queue orders by the block's recorded activity date and lists only blocks the registry marks in review. No block stands in review today, so the queue is empty.",
  items,
};

writeFileSync(join(root, "data/review-queue.json"), JSON.stringify(out, null, 2) + "\n");
console.log(`Wrote data/review-queue.json with ${items.length} item(s): ${items.map((i) => i.id).join(", ") || "none"}`);
