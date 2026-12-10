#!/usr/bin/env node
// Mismatch check: compares the site's generated data files against
// GitHub right now. Prints one line per mismatch and exits 1 if any
// are found. Run after make-jurisdictions.mjs, make-submissions.mjs,
// and a fresh copy of docs/rules-blocks.json from the federal repo.
// Run: node scripts/check-mismatch.mjs
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = p => JSON.parse(readFileSync(join(root, p), "utf8"));
const headers = { Accept: "application/vnd.github+json", "User-Agent": "lean-canadian-law-site" };
if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
async function get(url) { const r = await fetch(url, { headers }); if (r.status === 404) return null; if (!r.ok) throw new Error(`${url} -> ${r.status}`); return r.json(); }
let bad = 0;
const say = m => { bad++; console.log("MISMATCH:", m); };

// Jurisdictions: generated status vs repo existence right now
const jur = read("data/jurisdictions.json").jurisdictions;
for (const j of jur) {
  if (j.status === "Skipped") continue;
  const meta = await get(`https://api.github.com/repos/richardsondx/${j.repo}`);
  const exists = !!meta;
  if (exists && j.status === "Not started") say(`${j.slug}: site says Not started, repo ${j.repo} exists`);
  if (!exists && j.status !== "Not started") say(`${j.slug}: site says ${j.status}, repo ${j.repo} does not exist`);
  if (exists && j.counts) {
    const f = await get(`https://api.github.com/repos/richardsondx/${j.repo}/contents/results/counts.json`);
    if (f?.content) { const c = JSON.parse(Buffer.from(f.content, "base64").toString("utf8")); if (c.sections !== j.counts.sections) say(`${j.slug}: site counts say ${j.counts.sections} sections, repo counts say ${c.sections}`); }
  }
}
// Blocks registry: site copy vs federal repo file
const fedFile = await get("https://api.github.com/repos/richardsondx/lean-canadian-law/contents/docs/rules-blocks.json");
const fed = JSON.parse(Buffer.from(fedFile.content, "base64").toString("utf8"));
const siteReg = read("data/rules-blocks.json");
const fb = fed.blocks || fed, sb = siteReg.blocks || siteReg;
if (fb.length !== sb.length) say(`blocks: federal registry has ${fb.length}, site has ${sb.length}`);
for (const b of fb) { const s = sb.find(x => x.id === b.id); if (!s) say(`blocks: ${b.id} is in the federal registry, missing on the site`); else if (s.status !== b.status) say(`blocks: ${b.id} federal says ${b.status}, site says ${s.status}`); }
// Submissions: generated open count vs GitHub right now
const subs = read("data/submissions.json");
const openNow = await get("https://api.github.com/repos/richardsondx/lean-canadian-law/pulls?state=open&per_page=100");
if (openNow.length !== subs.counts.open) say(`submissions: site file has ${subs.counts.open} open pull requests, GitHub has ${openNow.length} (rerun make-submissions.mjs)`);
console.log(bad ? `${bad} mismatch(es) found` : "No mismatches: site data matches GitHub and the federal registry");
process.exit(bad ? 1 : 0);
