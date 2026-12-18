import { readFileSync } from "node:fs";
import assert from "node:assert/strict";

const repository = "richardsondx/lean-canadian-law-site";
const base = "https://api.github.com/repos/" + repository;
async function github(path) {
  const headers = { Accept: "application/vnd.github+json" };
  if (process.env.GITHUB_TOKEN) headers.Authorization = "Bearer " + process.env.GITHUB_TOKEN;
  const response = await fetch(base + path, { headers, signal: AbortSignal.timeout(15000) });
  if (!response.ok) throw Error("Could not verify contributor review " + path + " (" + response.status + ")");
  return response.json();
}

// Check the actual review identity and decision, not just a contributor-supplied name.
// Multiple rules can be approved in the same review, each with its own digest.
export async function verifyReviews(records, get = github) {
  const cache = new Map();
  const lookup = path => {
    if (!cache.has(path)) cache.set(path, get(path));
    return cache.get(path);
  };
  for (const [id, record] of Object.entries(records)) {
    const match = /^https:\/\/github\.com\/richardsondx\/lean-canadian-law-site\/pull\/(\d+)#pullrequestreview-(\d+)$/.exec(record.review);
    assert(match && /^[a-f0-9]{64}$/.test(record.digest), id);
    assert(record.accuracy === true && record.readability === true, id);
    const path = "/pulls/" + match[1];
    const pr = await lookup(path);
    const review = await lookup(path + "/reviews/" + match[2]);
    assert(pr.user.login === record.author && review.user.login === record.reviewer, id);
    assert(review.user.type === "User" && review.user.id !== pr.user.id, id);
    assert(review.state === "APPROVED" && review.html_url === record.review, id);
    const line = "Meaning approved | readability + accuracy | " + id + " | " + record.digest;
    assert(review.body?.split(/\r?\n/).some(v => v.trim() === line), "Missing signed-off draft for " + id);
  }
}

export async function verifyProductionGuides() {
  const records = JSON.parse(readFileSync("data/meaning-reviews/approved.json","utf8"));
  await verifyReviews(records);
}
