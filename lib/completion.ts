import { meaningSince } from "./meaning";
import { torontoDay } from "@/lib/toronto.mjs";
import lifts from "@/data/logic-landings.json";
import records from "@/data/recovered-landings.json";
import type { SiteData } from "./site-data";

// First-parent registry transitions to done, verified against GitHub's
// merged_at (Toronto calendar day) and merge_commit_sha for the listed pull requests.
const recovered: Record<string, { date: string; commit: string; pr: number }> =
  records;
export function completion(block: SiteData["blocks"][number], live: SiteData) {
  // Registry dates can reflect authorship before the merge (PRs 43, 116, 162).
  if (recovered[block.id]) return recovered[block.id];
  const recorded =
    block.landedOn ||
    live.claimHistory[block.id]?.find(
      (c) => c.state === "completed" && c.closed,
    )?.closed;
  if (recorded) return { date: torontoDay(recorded), pr: null };
  return undefined;
}

// Both language shards for these chapters shipped on Dec 8 (f8b020c5, db1065b9).
// Text measures source availability for today's scope, not the registry creation date.
const chapters = new Set([
  "B-3",
  "C-46",
  "C-8",
  "E-5.6",
  "E-15",
  "I-3.3",
  "O-9",
  "P-24.501",
  "S-22.7",
]);
const verifiedLogic = new Map(
  Object.entries(lifts).map(([id, [date, pr]]) => [
    id,
    { date: String(date), pr: Number(pr) },
  ]),
);

export function layerHistory(live: SiteData, date?: string) {
  const merges = new Map(
    (live.contributors ?? []).flatMap((c) =>
      c.landed.mergedPrs.map(
        (p) => [p.number, torontoDay(p.mergedAt)] as const,
      ),
    ),
  );
  return live.blocks.map((block) => {
    const stage = live.federalPicture.blockStages[block.id];
    const lifted =
      stage === "logic-lifted" || stage === "bilingual-m3-verified";
    const claim = live.federalPicture.blockLiftClaims?.[block.id];
    const pr = verifiedLogic.get(block.id)?.pr ?? claim?.liftPr;
    const rules = block.status === "done";
    const chapter = block.act.match(/\(([^()]+)\)$/)?.[1] ?? "";
    const dates = [
      chapters.has(chapter) ? "2026-12-08" : undefined,
      rules ? completion(block, live)?.date : undefined,
      lifted
        ? (verifiedLogic.get(block.id)?.date ??
          (pr ? merges.get(pr) : undefined))
        : undefined,
      meaningSince(block.id, date),
    ];
    const hasMeaning = !date && live.meaningCoverage
      ? !!live.meaningCoverage.blocks[block.id]
      : !!dates[3];
    return {
      block,
      dates,
      current: [!!dates[0], rules, lifted, hasMeaning],
      pr,
      lifter: claim?.lifter,
    };
  });
}
