// Run after next build. Verify both exported tables before publishing.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const read = path => JSON.parse(readFileSync(path, "utf8"));
const { contributors } = read("data/contributor-snapshot.json");
const legacy = new Map(read("data/leaderboard.json").entries.map(e => [e.github, e.verifiedBlocks + e.judgeRuns]));
const written = contributors.flatMap(c => c.landed.blocksWritten);
assert.equal(new Set(written).size, written.length, "Duplicate block credit");
const expected = contributors.map(({ login, landed, waiting }) => {
  const blocks = landed.blocksWritten.length;
  const checks = landed.checksRun.length + (legacy.get(login) ?? 0);
  const rules = landed.rulesWritten;
  return ["@" + login, blocks, checks, rules, blocks * 100 + checks * 25 + rules, waiting.claims.length, waiting.openPrs.length];
}).sort((a,b) => b[4]-a[4] || b[2]-a[2] || b[3]-a[3] || a[0].localeCompare(b[0]));
const html = readFileSync("out/contributors/index.html", "utf8");
const [board, everyone] = [...html.matchAll(/<tbody>(.*?)<\/tbody>/gs)].map(t =>
  [...t[1].matchAll(/<tr[^>]*>(.*?)<\/tr>/gs)].map(r =>
    [...r[1].matchAll(/<td[^>]*>(.*?)<\/td>/gs)].map(c => c[1].replace(/<[^>]+>/g, "").trim())));
assert.deepEqual(everyone, expected.map(row => row.map(String)));
assert.deepEqual(board.map(row => row.slice(0, 6)), expected.filter(row => row[4] > 0).slice(0, 10)
  .map((row, i) => ["#" + (i+1), ...row.slice(0, 5).map(String)]));
console.log(`Verified ${board.length} leaderboard rows and ${everyone.length} contributors.`);
