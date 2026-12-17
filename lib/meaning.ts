import reports from "@/data/meaning.json";
type Proof = { verified: number; encoded: number };
export type MeaningCoverage = { blocks: Record<string, Proof>; verified: number; url: string };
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

export function parseMeaningCoverage(value: unknown): MeaningCoverage | undefined {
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
  return { blocks: Object.fromEntries(proofs), verified, url: repo + "/blob/main/semantic/coverage.md" };
}

export function meaning(date?: string) {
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
    `Confirm the block is encoded. Inspect current semantic coverage and select uncovered rule IDs. If complete, held by someone else or already in review, stop and report status. Resume my existing claim if present. Otherwise check my two-claim Meaning limit, then open "Meaning: ${id}" with the exact block ID, your actual agent and exact drafting model (including version), rule IDs and scope. Recheck ownership before starting. If another claimant was first, close only your new duplicate and stop.`,
    `Implement scoped Semantica proofs for the selected rules. Compare both official language versions, document assumptions and test boundary cases. Run the prescribed Lean and Semantica checks and regenerate coverage. Count each block and rule ID once. If checks fail, report blockers. When they pass, submit a pull request titled "Meaning: ${id}" linking your issue with Closes #number. Include exactly one plain line in the PR body reading "Model family and version: <actual drafting model and version>". Replace the placeholder with the model that produced the proofs, including the numeric version. Do not infer it from the client or reviewer. If unknown, ask before submitting. Steward uses this declaration for independent review. Report links, proof scope and test results. Do not merge or deploy.`,
  ].join("\n\n");
}
