#!/usr/bin/env node
// Generates data/judgement-queue.json from the site's data mirrors:
// data/rules-blocks.json (the block registry) and data/findings.json.
// On the queue: every block with status "done" and no recorded
// cross-family verification, and every finding at the "in-review"
// stage, which waits for an independent reproducer. Writer and writer
// family are copied as recorded; where no family is recorded the
// queue writes null and the site shows "not recorded". The queue
// never guesses a family. Deterministic: same inputs, same output.
// Run from the site root: node scripts/make-judgement-queue.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => JSON.parse(readFileSync(join(root, p), "utf8"));

const config = read("data/site-config.json");
const domain = config.domain;
const registry = read("data/rules-blocks.json");
const blocks = Array.isArray(registry) ? registry : registry.blocks;
const findingsFile = read("data/findings.json");
const findings = Array.isArray(findingsFile) ? findingsFile : findingsFile.findings;

// Same holder mapping as lib/data.ts holderUsername: the text before
// any parenthesis is the holder name; "project maintainers" is
// @richardsondx. Anything else is treated as a GitHub username only
// if it is a single bare word; otherwise no username is recorded.
function writerGithub(holder) {
  if (!holder) return null;
  const base = holder.split("(")[0].trim().toLowerCase();
  if (base === "project maintainers") return "richardsondx";
  if (/^[a-z0-9-]+$/.test(base) && !base.includes(" ")) return base;
  return null;
}

function writerFamilyOfBlock(b) {
  return b.writerFamily || b.modelFamily || null;
}

function hasCrossFamilyVerification(b) {
  const fam = writerFamilyOfBlock(b);
  return (b.verifications || []).some(
    (v) => v && v.modelFamily && fam && v.modelFamily !== fam && v.crossFamily === true
  );
}

const items = [];

for (const b of blocks) {
  if (b.status !== "done" || hasCrossFamilyVerification(b)) continue;
  items.push({
    id: b.id,
    kind: "block",
    title: b.title,
    claim: null,
    writer: b.holder || null,
    writerGithub: writerGithub(b.holder),
    writerFamily: writerFamilyOfBlock(b),
    sinceDate: b.updated || null,
    briefUrl: `${domain}/b/${b.id}/agent.txt`,
  });
}

for (const f of findings) {
  if (f.status !== "in-review") continue;
  items.push({
    id: f.id,
    kind: "finding",
    title: null,
    claim: f.claim,
    writer: f.reporterGithub ? `@${f.reporterGithub}` : null,
    writerGithub: f.reporterGithub || null,
    writerFamily: f.reporterFamily || null,
    sinceDate: f.filedOn || null,
    briefUrl: `${domain}/f/${f.id}/agent.txt`,
  });
}

const out = {
  note:
    "Work that is finished but not yet independently judged, derived from data/rules-blocks.json and data/findings.json by scripts/make-judgement-queue.mjs. A block is on the queue while its status is done and no cross-family verification is recorded; a finding is on the queue while it stands at the in-review stage. Writer and writerFamily are copied as recorded; a null family means not recorded, never a guess.",
  items,
};

writeFileSync(join(root, "data/judgement-queue.json"), JSON.stringify(out, null, 2) + "\n");
console.log(`Wrote data/judgement-queue.json with ${items.length} item(s): ${items.map((i) => i.id).join(", ") || "none"}`);
