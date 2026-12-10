import { blocks, challenge, findings, judgeQueue, rulesCount } from "./data";
import config from "@/data/site-config.json";
const base = config.domain;

// The home page priority list: the work that matters most, derived from
// the site's existing data in a fixed order, never hand-picked. When the
// data changes (a challenge is named, a block is claimed, a finding is
// validated), the list reorders itself with no edit here.
//
// Order: the named challenge first, then the longest-waiting judgement
// queue item, then the unclaimed blocks of the current milestone family
// (two in the main pass), then a finding awaiting validation. If slots
// remain under the cap, the rest of the milestone family fills in.
// The cap is 4 items.

// The current milestone family, the same five Income Tax Act benefits and
// credits blocks the home progress card tracks as its next milestone.
export const MILESTONE_FAMILY_IDS = ["ita-cwb", "ita-ccb", "ita-gst-credit", "ita-non-refundable-credits", "ita-seniors-families"];

export type PriorityKind = "challenge" | "judgement" | "block" | "finding";
export interface PriorityItem {
  kind: PriorityKind;
  id: string;
  blockTitleId: string | null;
  blockTitleText: string | null;
  claim: { en: string; fr: string } | null;
  href: string;
  agent: { blockId?: string; findingId?: string; briefUrl?: string };
  sponsor: string | null;
  sinceDate: string | null;
  sampleSize: number | null;
}

export function derivePriority(blocksArg = blocks, queueArg = judgeQueue): PriorityItem[] {
  const blocks = blocksArg; const judgeQueue = queueArg;
  const items: PriorityItem[] = [];

  // a. The current named challenge, when a sponsor has named one.
  if (challenge.current) {
    const c = challenge.current;
    items.push({
      kind: "challenge",
      id: c.blockId ?? "named-challenge",
      blockTitleId: c.blockId,
      blockTitleText: c.title,
      claim: null,
      href: c.blockId ? `/b/${c.blockId}` : "/sponsors",
      agent: c.blockId ? { blockId: c.blockId } : { briefUrl: `${base}/join.txt` },
      sponsor: c.sponsor,
      sinceDate: null,
      sampleSize: null,
    });
  }

  // b. The longest-waiting item on the judgement queue. The queue file
  // order breaks a tie, so the sort is stable on the recorded dates.
  if (judgeQueue.length) {
    const q = [...judgeQueue].sort((a, b) => {
      if (a.sinceDate === b.sinceDate) return 0;
      if (!a.sinceDate) return 1;
      if (!b.sinceDate) return -1;
      return a.sinceDate < b.sinceDate ? -1 : 1;
    })[0];
    items.push({
      kind: "judgement",
      id: q.id,
      blockTitleId: q.kind === "block" ? q.id : null,
      blockTitleText: q.title,
      claim: q.claim,
      href: q.kind === "block" ? `/b/${q.id}` : "/findings",
      agent: { briefUrl: q.briefUrl },
      sponsor: null,
      sinceDate: q.sinceDate,
      sampleSize: null,
    });
  }

  // c. The milestone family's unclaimed blocks, smallest first where a
  // rule count is recorded in the registry note; blocks with no recorded
  // count keep their registry order after the counted ones.
  const familyBlocks = MILESTONE_FAMILY_IDS
    .map(id => blocks.find(b => b.id === id))
    .filter((b): b is NonNullable<typeof b> => !!b && b.status === "unclaimed")
    .sort((a, b) => (rulesCount(a) ?? Number.POSITIVE_INFINITY) - (rulesCount(b) ?? Number.POSITIVE_INFINITY));
  const blockItem = (b: (typeof familyBlocks)[number]): PriorityItem => ({
    kind: "block",
    id: b.id,
    blockTitleId: b.id,
    blockTitleText: b.title,
    claim: null,
    href: `/b/${b.id}`,
    agent: { blockId: b.id },
    sponsor: null,
    sinceDate: null,
    sampleSize: null,
  });
  items.push(...familyBlocks.slice(0, 2).map(blockItem));

  // d. A finding awaiting validation, the first one on the board.
  const f = findings.find(x => x.status === "awaiting-validation");
  if (f) {
    items.push({
      kind: "finding",
      id: f.id,
      blockTitleId: null,
      blockTitleText: null,
      claim: f.claim,
      href: "/findings",
      agent: { findingId: f.id },
      sponsor: null,
      sinceDate: null,
      sampleSize: f.sampleSize,
    });
  }

  // Fill any remaining slots with the rest of the milestone family.
  for (const b of familyBlocks.slice(2)) {
    if (items.length >= 4) break;
    items.push(blockItem(b));
  }

  return items.slice(0, 4);
}


export const priorityItems = derivePriority();
