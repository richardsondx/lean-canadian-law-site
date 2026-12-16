#!/usr/bin/env node
// Generates data/submissions.json from GitHub, the source of truth.
// Repo: richardsondx/lean-canadian-law
// For each pull request: number, title, author, created/updated dates,
// draft flag, merged flag, block id parsed from the body/title, claim
// issue parsed from the body, and Steward review status.
// Steward review = an issue comment whose body starts with / contains
// "I'm Steward. I review pull requests" (posted by the maintainer account).
// Also lists open claim issues (title "Claim: <block-id>").
// No token needed for this public repo. Set GITHUB_TOKEN to raise rate limits.
// Run: node scripts/make-submissions.mjs
import { torontoDay } from "../lib/toronto.mjs";
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const REPO = "richardsondx/lean-canadian-law";
const headers = { Accept: "application/vnd.github+json", "User-Agent": "lean-canadian-law-site" };
if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

async function get(path) {
  const r = await fetch(`https://api.github.com/repos/${REPO}${path}`, { headers });
  if (!r.ok) throw new Error(`GitHub ${path} -> ${r.status}`);
  return r.json();
}

function blockOf(pr) {
  const t = pr.title.match(/Rules block ([a-z][a-z0-9-]+):/i) || pr.title.match(/Verification run:\s*([a-z][a-z0-9-]+),/i);
  if (t) return t[1];
  const body = pr.body || "";
  const m = body.match(/Block ID[^`\n]*`([a-z][a-z0-9-]*-[a-z0-9-]+)`/i);
  return m ? m[1] : null;
}
function claimOf(pr) {
  const m = (pr.body || "").match(/Claim issue:\s*#(\d+)/i);
  return m ? Number(m[1]) : null;
}
function kindOf(pr) {
  if (/^Verification run:/i.test(pr.title)) return "verification";
  if (/^Rules block/i.test(pr.title)) return "rules-block";
  if (/Awaiting determination/i.test(pr.title)) return "fix-awaiting-determination";
  return "other";
}

const open = await get("/pulls?state=open&per_page=100&sort=created&direction=asc");
const all = await get("/pulls?state=closed&per_page=30&sort=updated&direction=desc");
const merged = all.filter(p => p.merged_at);
const issues = await get("/issues?state=open&per_page=100");
const claims = issues.filter(i => !i.pull_request && /^Claim:/i.test(i.title)).map(i => ({
  number: i.number, block: i.title.replace(/^Claim:\s*/i, "").trim(),
  author: i.user.login, avatar: i.user.avatar_url, createdAt: torontoDay(i.created_at), url: i.html_url,
}));

async function withSteward(pr) {
  const comments = await get(`/issues/${pr.number}/comments?per_page=100`);
  const steward = comments.find(c => /I'?m Steward\. I review pull requests/i.test(c.body || ""));
  return {
    number: pr.number, title: pr.title, author: pr.user.login,
    avatar: pr.user.avatar_url, url: pr.html_url,
    createdAt: torontoDay(pr.created_at), updatedAt: torontoDay(pr.updated_at),
    mergedAt: pr.merged_at ? torontoDay(pr.merged_at) : null,
    draft: !!pr.draft, kind: kindOf(pr), block: blockOf(pr), claimIssue: claimOf(pr),
    awaitingDetermination: /Awaiting determination/i.test(pr.title),
    stewardReviewed: !!steward,
    stewardReviewedAt: steward ? torontoDay(steward.created_at) : null,
    stewardUrl: steward ? steward.html_url : null,
    state: pr.merged_at ? "merged" : "open",
  };
}

const openSubs = [];
for (const pr of open) openSubs.push(await withSteward(pr));
const mergedSubs = [];
for (const pr of merged.slice(0, 20)) mergedSubs.push(await withSteward(pr));

const out = {
  note: "Live submission record generated from the GitHub API by scripts/make-submissions.mjs. Source of truth is GitHub: open and merged pull requests, open claim issues, and Steward review comments. Nothing here is hand edited.",
  generatedAt: new Date().toISOString(),
  repo: REPO,
  counts: {
    open: openSubs.length,
    unreviewed: openSubs.filter(p => !p.stewardReviewed).length,
    reviewed: openSubs.filter(p => p.stewardReviewed).length,
    mergedRecent: mergedSubs.length,
    openClaims: claims.length,
  },
  open: openSubs,
  mergedRecent: mergedSubs,
  claims,
};
writeFileSync(join(root, "data/submissions.json"), JSON.stringify(out, null, 2) + "\n");
console.log(`Wrote data/submissions.json: ${out.counts.open} open (${out.counts.unreviewed} unreviewed), ${out.counts.mergedRecent} merged, ${out.counts.openClaims} open claims`);
