import snapshot from "@/data/coverage-snapshot.json";
import reports from "@/data/meaning.json";
type Proof = { verified: number; encoded: number };
export type MeaningCoverage = { sha: string; date: string; blocks: Record<string, Proof>; verified: number; url: string };
const history: Record<string, { sha: string; blocks: Record<string, Proof> }> =
  reports;
const days = Object.keys(history).sort();
export const recommendedModels = [
  "GPT 6.3 Astra",
  "GPT Sol 6.2",
  "Opus 5.5",
  "Fable 5.2",
];
export const repo = "https://github.com/richardsondx/lean-canadian-law";
export const MEANING_COVERAGE_URL =
  "https://raw.githubusercontent.com/richardsondx/lean-canadian-law/main/semantic/coverage.json";

export function parseMeaningCoverage(value: unknown, sha: string, date: string): MeaningCoverage | undefined {
  if (!value || typeof value !== "object") return;
  const { schema, blocks, totals } = value as {
    schema?: unknown;
    blocks?: unknown;
    totals?: { verified?: unknown };
  };
  if (schema !== "calaw-semantic-coverage/2" || !Array.isArray(blocks) || !blocks.length) return;

  const seen = new Set<string>();
  const proofs: [string, Proof][] = [];
  let verified = 0;
  for (const row of blocks) {
    const { block, encoded, verified: count } = row ?? {};
    if (typeof block !== "string" || !/^[a-z0-9_-]+$/.test(block) || seen.has(block)
      || !Number.isSafeInteger(encoded) || !Number.isSafeInteger(count) || count < 0 || count > encoded) return;
    seen.add(block);
    verified += count;
    if (count) proofs.push([block, { encoded, verified: count }]);
  }
  if (!Number.isSafeInteger(verified) || totals?.verified !== verified) return;
  return { sha, date, blocks: Object.fromEntries(proofs), verified, url: repo + "/blob/" + sha + "/semantic/coverage.md" };
}

const current = {
  day: snapshot.date.slice(0, 10),
  url: repo + "/blob/" + snapshot.sha + "/semantic/coverage.md",
  verified: snapshot.coverage.reduce((sum, row) => sum + row.verified, 0),
  blocks: Object.fromEntries(snapshot.coverage.filter(row => row.verified).map(row => [row.block, row])),
};
export function meaning(date?: string) {
  if (!date) return current;
  const day = days.filter((d) => !date || d <= date).at(-1);
  const blocks: Record<string, Proof> = day ? history[day].blocks : {};
  const verified = Object.values(blocks).reduce((n, b) => n + b.verified, 0);
  const url =
    repo +
    "/blob/" +
    (day ? history[day].sha : "main") +
    "/semantic/coverage.md";
  return { blocks, verified, url, day };
}
export function meaningSince(id: string, date?: string) {
  return days.find((d) => (!date || d <= date) && history[d].blocks[id]);
}

/** Rank only available, already-started work. Keep the registry order for ties. */
export function partialQueue<T extends { id: string; status: string }>(
  registry: readonly T[], proofs: MeaningCoverage["blocks"], claims?: Record<string, unknown>,
) {
  return registry.flatMap(block => {
    const proof = proofs[block.id];
    if (block.status !== "done" || claims?.[block.id] || !proof?.verified ||
        proof.verified >= proof.encoded) return [];
    return [{ block, remaining: proof.encoded - proof.verified }];
  }).sort((a, b) => a.remaining - b.remaining);
}

export const meaningQueueHref = "/contribute/?layer=meaning#layers";
export function meaningTaskHref(id: string) {
  return `/b/${encodeURIComponent(id)}/meaning/`;
}

export function meaningPrompt(
  id: string,
  action: "work" | "release" | "review",
  lang: string,
) {
  const intro = `Layer 4 · Meaning — ${id} in ${repo}. Reply in ${lang === "fr" ? "French" : "English"}. Read the current repository instructions, CONTRIBUTING.md and semantic/README.md. Use the latest main branch and confirm the exact block ID.`;
  if (action === "review")
    return (
      intro +
      " Review only. Replay the scoped proofs for this block, compare the English and French sources, check assumptions and boundary cases, and report gaps with evidence. Do not edit files or change claims."
    );
  const check = `Use the authenticated GitHub account. Check all open issues titled exactly "Meaning: ${id}" and all open Meaning pull requests for this block, including drafts. The earliest open issue holds it. Never change Rules or Lift claims, another person's work, or another block. If ownership or availability is unclear, stop and explain.`;
  if (action === "release")
    return [
      intro,
      check,
      `Release only my own active Meaning claim. If a pull request is open, leave it and the claim intact and explain the reservation. If I have no active claim, do nothing. Otherwise close only my matching issue as not planned, preserve all work, recheck availability and report the result. Do not create a claim or modify code.`,
    ].join("\n\n");
  return [
    intro,
    check,
    `For a new task with no claim or verified proofs, confirm Rules are done and the current federal block stage is logic-lifted or bilingual-m3-verified before claiming. Stop if either prerequisite is unconfirmed. Preserve existing claims and proofs. The goal is to verify every remaining rule in this block. List all rule IDs from the current generated module. Subtract only distinct verified rule IDs for this block in semantic/coverage.json checks. Ignore auxiliary findings. Treat missing coverage as unverified and reconcile any discrepancies with the current inventory before starting. If complete, held by someone else or already in review, stop and report status. Resume my existing claim if present. Before opening a new claim for a block with zero verified rules, check current coverage and open Meaning issues and PRs across all blocks. If any partially verified block is available, stop and link to the one with the fewest rules remaining at https://law.nshipyard.com/b/<block-id>/meaning/ instead of claiming a new block. Do not switch blocks without my approval. For a new claim check my two-claim Meaning limit, then open "Meaning: ${id}" with the exact block ID, your actual agent and exact drafting model (including version), all remaining rule IDs and scope. Recheck ownership before starting. If another claimant was first, close only your new duplicate and stop.`,
    `Inspect existing Layer 3 Rule fields and evaluators first. Bind matching evaluators directly and prove their correspondence without implementing the same logic again. Implement scoped Semantica proofs for every remaining rule. Preserve existing proofs. Work in batches, recording verified and outstanding IDs after each batch. Continue through all independent rules even if one is blocked. A successful batch is not completion. Never weaken a proof, omit a rule or change a denominator to reach completion. Compare both official language versions, document assumptions and test boundary cases. Run the prescribed Lean and Semantica checks and regenerate coverage. Count each block and rule ID once. Compare the regenerated verified IDs with the full current inventory. Report before and after counts. If checks fail or any IDs remain unverified, keep the claim open, preserve progress, list outstanding IDs and blockers and give the next step. Do not submit a closing PR in that case. Only when all checks pass and every rule is verified, submit a pull request titled "Meaning: ${id}" linking your issue with Closes #number. Include exactly one plain line in the PR body reading "Model family and version: <actual drafting model and version>". Replace the placeholder with the model that produced the proofs, including the numeric version. Do not infer it from the client or reviewer. If unknown, ask before submitting. Steward uses this declaration for independent review. Report links, proof scope and test results. Do not merge or deploy.`,
  ].join("\n\n");
}
