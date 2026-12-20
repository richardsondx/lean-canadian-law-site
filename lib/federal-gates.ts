import type { Block } from "./claims";

// Pinned bilingual source landings used by both the wheel and the claim gate.
const chapters = new Set(["B-3","C-46","C-8","E-5.6","E-15","I-3.3","O-9","P-24.501","S-22.7"]);
export function textLanding(act: string) {
  const chapter = act.match(/\(([^()]+)\)$/)?.[1] ?? "";
  return chapters.has(chapter) ? "2026-12-08" : chapter === "L-2" ? "2026-12-09" : undefined;
}

export function rulesBlocker(b: Block, registry: readonly Block[], claims: Record<string,unknown>) {
  if (b.status !== "unclaimed" || claims[b.id] || b.holder || b.pr) return;
  if (!textLanding(b.act)) return "text";
  return b.dependsOn?.find(id => !registry.some(x => x.id === id && x.status === "done"));
}

export function logicComplete(stage?: string) {
  return stage === "logic-lifted" || stage === "bilingual-m3-verified";
}

export function meaningBlocker(status: string | undefined, stage: string | undefined, claim: unknown, verified: number) {
  // Retain earlier proof work and open PRs, including pre-integration proofs.
  if (claim || verified > 0) return;
  if (status !== "done") return "rules";
  if (!logicComplete(stage)) return "logic";
}

// Rules may land before the corresponding Meaning replay is published.
export function rulesProgress(data: { blocks: Block[]; liveRules?: { blocks: Block[] }; claimsByBlock: Record<string, unknown> }) {
  const blocks = data.liveRules?.blocks ?? data.blocks;
  const done = blocks.filter(b => b.status === "done").length;
  const busy = blocks.filter(b => b.status !== "done" &&
    (b.status !== "unclaimed" || data.claimsByBlock[b.id] || b.holder || b.pr)).length;
  return { done, busy, total: blocks.length };
}
