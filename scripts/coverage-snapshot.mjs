import { writeFile } from "node:fs/promises";
import { snapshotReport } from "../lib/coverage-pair.mjs";

const project = "richardsondx/lean-canadian-law";
async function get(url) {
  const r = await fetch(url, {signal: AbortSignal.timeout(30000)});
  if (!r.ok) throw Error(url + " " + r.status);
  return r.json();
}
const {sha, commit} = await get("https://api.github.com/repos/" + project + "/commits/main");
if (!/^[0-9a-f]{40}$/.test(sha)) throw Error("Missing coverage revision");
const raw = "https://raw.githubusercontent.com/" + project + "/";
const [feed, original, registry, targets, bindings] = await Promise.all([
  get(raw + "site-data/site-data.json"),
  get(raw + sha + "/semantic/coverage.json"),
  get(raw + sha + "/docs/rules-blocks.json"),
  get(raw + sha + "/semantic/targets.json"),
  get(raw + sha + "/semantic/bindings.json"),
]);
const report = snapshotReport(feed, original, targets);
const {generatedAt, blocksSummary, meaningClaims, federalPicture} = feed;
const source = new Map(registry.blocks.map(b => [b.id, b]));
const blocks = feed.blocks.map(({verifications, ...row}) => {
  const block = source.get(row.id);
  if (!block || !block.scope || (row.status === "done" && block.status !== "done")) throw Error("Missing source scope for " + row.id);
  return { ...row, scope: block.scope, notes: block.notes };
});
// Keep the source links pinned to the exact revision checked above.
const modules = new Map();
const verified = new Map(original.checks.filter(c => c.verdict === "VERIFIED" && c.rule)
  .map(c => [c.semantic_id, c]));
for (const binding of bindings) {
  const check = verified.get(binding.semantic_id);
  if (!check) continue;
  if (targets[binding.semantic_id]?.block !== check.block ||
      targets[binding.semantic_id]?.rule !== check.rule ||
      !/^CaLaw(\.[A-Za-z0-9_]+)+$/.test(binding.lean_module)) throw Error("Invalid proof source");
  if (!modules.has(check.block)) modules.set(check.block, new Set());
  modules.get(check.block).add(binding.lean_module);
  verified.delete(binding.semantic_id);
}
if (verified.size) throw Error("Missing proof sources");
const snapshot = {
  proofModules: Object.fromEntries([...modules].map(([id, names]) => [id, [...names].sort()])),
  sha, date: commit.committer.date,
  registry: {generatedAt, blocksSummary, meaningClaims, blocks, federalPicture},
  coverage: report.blocks.map(({block, encoded, verified}) => ({block, encoded, verified})),
};
await writeFile(new URL("../data/coverage-snapshot.json", import.meta.url), JSON.stringify(snapshot, null, 1) + "\n");
console.log(sha, report.totals);
