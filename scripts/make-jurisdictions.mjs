#!/usr/bin/env node
// Generates data/jurisdictions.json from GitHub, the source of truth.
// For each jurisdiction: does the repo exist, when was it created and
// last pushed, and what does its results/counts.json say.
// Status rule: a repo with a counts file is Done. A repo with no counts
// file is In progress. No repo is Not started.
// One exception, recorded from Richardson's decision on Dec 9, 2026:
// Quebec is Skipped. LegisQuebec says authorization from Publications
// du Quebec, plus royalties, is needed to download Quebec law and
// process it with AI. That reason is written on the site in plain words.
// Run: node scripts/make-jurisdictions.mjs
import { torontoDay } from "../lib/toronto.mjs";
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const OWNER = "richardsondx";
const headers = { Accept: "application/vnd.github+json", "User-Agent": "lean-canadian-law-site" };
if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

const LIST = [
  ["federal", "lean-canadian-law"], ["ontario", "lean-ontario-law"], ["alberta", "lean-alberta-law"],
  ["british-columbia", "lean-british-columbia-law"], ["quebec", "lean-quebec-law"], ["manitoba", "lean-manitoba-law"],
  ["saskatchewan", "lean-saskatchewan-law"], ["nova-scotia", "lean-nova-scotia-law"], ["new-brunswick", "lean-new-brunswick-law"],
  ["newfoundland-and-labrador", "lean-newfoundland-law"], ["prince-edward-island", "lean-pei-law"], ["yukon", "lean-yukon-law"],
  ["northwest-territories", "lean-northwest-territories-law"], ["nunavut", "lean-nunavut-law"],
];
const SKIPPED = {
  quebec: {
    status: "Skipped",
    reasonEn: "Skipped. LegisQuebec says authorization from Publications du Quebec, plus royalties, is needed to download Quebec law and process it with AI. Quebec law will not be built until that changes.",
    reasonFr: "Écarté. LégisQuébec dit qu'il faut une autorisation de Publications du Québec, plus des redevances, pour télécharger le droit du Québec et le traiter avec l'IA. Le droit du Québec ne sera pas construit tant que cela ne change pas.",
  },
};

async function get(url) {
  const r = await fetch(url, { headers });
  if (r.status === 404) return null;
  if (!r.ok) throw new Error(`${url} -> ${r.status}`);
  return r.json();
}

const out = [];
for (const [slug, repo] of LIST) {
  if (SKIPPED[slug]) { out.push({ slug, repo, ...SKIPPED[slug], repoUrl: null, counts: null, createdAt: null, pushedAt: null }); continue; }
  const meta = await get(`https://api.github.com/repos/${OWNER}/${repo}`);
  if (!meta) { out.push({ slug, repo, status: "Not started", repoUrl: null, counts: null, createdAt: null, pushedAt: null }); continue; }
  const countsFile = await get(`https://api.github.com/repos/${OWNER}/${repo}/contents/results/counts.json`);
  let counts = null;
  if (countsFile && countsFile.content) {
    const j = JSON.parse(Buffer.from(countsFile.content, "base64").toString("utf8"));
    const instruments = j.instruments && typeof j.instruments === "object"
      ? Object.values(j.instruments).reduce((a, v) => a + (typeof v === "number" ? v : 0), 0) : (j.instruments ?? null);
    counts = { sections: j.sections ?? null, subdivisions: j.subdivisions ?? null, instruments, internalRefs: j.internalRefs ?? null, externalRefs: j.externalRefs ?? null, defRefs: j.defRefs ?? null, refsChecked: (j.internalRefs ?? 0) + (j.externalRefs ?? 0) + (j.defRefs ?? 0), faultsInternal: j.faults?.internal ?? null, duplicates: j.faults?.duplicates ?? null, divergences: j.divergences ?? null, shards: typeof j.shards === "number" ? j.shards : null };
  }
  out.push({ slug, repo, status: counts ? "Done" : "In progress", repoUrl: meta.html_url, counts, createdAt: torontoDay(meta.created_at), pushedAt: torontoDay(meta.pushed_at) });
}
const data = { note: "Jurisdiction status generated from GitHub by scripts/make-jurisdictions.mjs. Repo exists plus results/counts.json means Done. Quebec is Skipped for the reason recorded in this file's generator.", generatedAt: new Date().toISOString(), jurisdictions: out };
writeFileSync(join(root, "data/jurisdictions.json"), JSON.stringify(data, null, 2) + "\n");
console.log(out.map(j => `${j.slug}: ${j.status}${j.counts ? ` (${j.counts.sections} sections)` : ""}`).join("\n"));
