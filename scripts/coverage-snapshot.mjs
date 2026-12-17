import { writeFile } from "node:fs/promises";
import { validatePair } from "../lib/coverage-pair.mjs";

const project = "richardsondx/lean-canadian-law";
async function get(url) {
  const r = await fetch(url, {signal: AbortSignal.timeout(30000)});
  if (!r.ok) throw Error(url + " " + r.status);
  return r.json();
}
const {sha, commit} = await get("https://api.github.com/repos/" + project + "/commits/main");
if (!/^[0-9a-f]{40}$/.test(sha)) throw Error("Missing coverage revision");
const raw = "https://raw.githubusercontent.com/" + project + "/";
const [feed, report, registry] = await Promise.all([
  get(raw + "site-data/site-data.json"),
  get(raw + sha + "/semantic/coverage.json"),
  get(raw + sha + "/docs/rules-blocks.json"),
]);
validatePair(feed, report);
const {generatedAt, blocksSummary, meaningClaims, federalPicture} = feed;
const source = new Map(registry.blocks.map(b => [b.id, b]));
const blocks = feed.blocks.map(({verifications, ...row}) => {
  const block = source.get(row.id);
  if (!block || !block.scope) throw Error("Missing source scope for " + row.id);
  return { ...row, scope: block.scope, notes: block.notes };
});
const snapshot = {
  sha, date: commit.committer.date,
  registry: {generatedAt, blocksSummary, meaningClaims, blocks, federalPicture},
  coverage: report.blocks.map(({block, encoded, verified}) => ({block, encoded, verified})),
};
await writeFile(new URL("../data/coverage-snapshot.json", import.meta.url), JSON.stringify(snapshot, null, 1) + "\n");
console.log(sha, report.totals);
