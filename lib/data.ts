
import registry from "@/data/rules-blocks.json";
import live from "@/data/agents-live.json";
import board from "@/data/leaderboard.json";
import config from "@/data/site-config.json";
import sponsorsData from "@/data/sponsors.json";
import activityData from "@/data/activity.json";
import challengeData from "@/data/challenge.json";
import backersData from "@/data/tokenfuel-backers.json";
import findingsData from "@/data/findings.json";
export type FindingStatus = "filed" | "awaiting-validation" | "in-review" | "confirmed" | "not-reproduced" | "already-known" | "fixed";
export interface Finding { id: string; claim: { en: string; fr: string }; repo: string; repoUrl: string; jurisdiction: string; reporterGithub: string | null; sampleSize: number | null; sample: { en: string; fr: string }; status: FindingStatus; filedOn: string; issueUrl: string | null; source: { en: string; fr: string }; fixedBy?: string | null; fixDate?: string | null; fixUrl?: string | null; determinationBy?: string | null; }
export const findings = (findingsData as { note: string; findings: Finding[] }).findings;
// The findings board pill colours follow the site rule: confirmed and fixed
// read as done (pale red), work under way reads amber, the rest stay grey.
export function findingStatusClass(status: string): string {
  if (status === "confirmed" || status === "fixed") return "done";
  if (status === "awaiting-validation" || status === "in-review") return "progress";
  return "";
}
export interface BackerContribution { name: string; amount: number; date: string; }
export const tokenfuelBackers = backersData as { note: string; source: string; generatedAt: string; contributions: BackerContribution[] };
// Newest contribution first. Rows are never merged or deduped by name: two
// people can share a name, so every contribution keeps its own row and date.
export const backerRows: BackerContribution[] = [...tokenfuelBackers.contributions].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
export const backerTotals = {
  total: tokenfuelBackers.contributions.reduce((n, c) => n + c.amount, 0),
  backers: new Set(tokenfuelBackers.contributions.map(c => c.name)).size,
  contributions: tokenfuelBackers.contributions.length,
};
export interface NamedChallenge { title: string; sponsor: string; blockId: string | null; }
export const challenge = challengeData as { note: string; current: NamedChallenge | null; exampleBlockId: string };
export const sponsorCount: number = (sponsorsData.supporters as unknown[]).length;
export interface DayActivity { date: string; commits: number; }
export const activity = activityData as { note: string; generatedOn: string; repo: string; total: number; from: string; to: string; days: DayActivity[] };
import type { Block } from "./claims";
export const blocks = registry.blocks as unknown as Block[];
export const agentsLive = live;
export const leaderboard = board;
export const siteConfig = config;
export const counts = {
  sections: 269084, subdivisions: 972401, refsChecked: 186888, internal: 49037, external: 125328, defRefs: 12334,
  instruments: 11748, dangling: 132, defFaultsLocal: 5631, defFaultsFamily: 4315, shards: 125,
};
export interface Jurisdiction { slug: string; name: string; repoName: string; status: string; repoUrl: string | null; note: string; }
export function flagSrc(j: Jurisdiction): string { return `/flags/${j.slug === "federal" ? "canada" : j.slug}.svg`; }
export interface ProfileLine { blockId: string; en: string; fr: string; }
export interface ActivityLine extends ProfileLine { date: string | null; }
export interface BoardEntry { rank: number; name: string; github: string; verifiedBlocks: number; judgeRuns: number; rulesEncoded: number; detail: string; credits: ProfileLine[]; activity: ActivityLine[]; }
export const boardEntries = leaderboard.entries as unknown as BoardEntry[];
// The newest recorded activity date for a contributor, or null when no
// activity carries a date. Nothing is guessed: no date recorded, no date shown.
export function lastActive(e: BoardEntry): string | null {
  const dates = e.activity.map(a => a.date).filter((d): d is string => !!d).sort();
  return dates.length ? dates[dates.length - 1] : null;
}
// A block holder shown on the site is a person, named by their GitHub
// username. "project maintainers" is Richardson himself, @richardsondx.
// Returns the username to display and link, or null when the holder text
// is not a username (the caller then falls back to plain text).
export function holderUsername(holder: string | null): string | null {
  if (!holder) return null;
  const base = holder.replace(/\s*\([^)]*\)\s*$/, "").trim();
  if (base === "project maintainers") return "richardsondx";
  if (/^[A-Za-z0-9-]+$/.test(base)) return base;
  return null;
}
// The status pill colour class, shared by jurisdiction and block statuses:
// done reads pale red, work under way reads amber, untouched stays grey.
export function statusClass(status: string): string {
  if (status === "done" || status === "Done") return "done";
  if (status === "In progress" || status === "claimed" || status === "in-review") return "progress";
  return "";
}
// The rule count written down in a block's registry note ("32 rules, part
// of the 63-rule F6 pilot..."), or null when the note gives no count.
export function rulesCount(b: Block): number | null {
  const m = b.notes.match(/(\d+)\s+rules/);
  return m ? parseInt(m[1], 10) : null;
}
// Blocks whose registry note or scope names this block as already encoded
// there: they extend this block's rules instead of writing them again.
export function blocksBuildingOn(b: Block): Block[] {
  return blocks.filter(x => x.id !== b.id && (x.notes + " " + x.scope).includes(b.id));
}
export type ContributorRole = "writer" | "holder" | "checker" | "judge";
export interface BlockContributor { github: string; role: ContributorRole | null; credit: ProfileLine | null; }
// Everyone written down for a block: its holder (the writer when the block
// is done, the claim holder while it is held) plus anyone with a recorded
// credit for the block on the leaderboard. Nothing beyond the record.
export function blockContributors(b: Block): BlockContributor[] {
  const out: BlockContributor[] = [];
  const hu = holderUsername(b.holder);
  if (hu) {
    const role: ContributorRole | null = b.status === "done" ? "writer" : b.status === "claimed" || b.status === "in-review" ? "holder" : null;
    out.push({ github: hu, role, credit: null });
  }
  for (const e of boardEntries) {
    const cr = e.credits.find(c => c.blockId === b.id);
    if (!cr) continue;
    const ex = out.find(p => p.github === e.github);
    if (ex) ex.credit = cr;
    else out.push({ github: e.github, role: null, credit: cr });
  }
  return out;
}
export interface VerificationLine { who: string; layer: string | null; date: string | null; }
// A block's recorded verification events, read defensively from the
// registry: only entries that name who ran the check produce a line.
export function verificationLines(b: Block): VerificationLine[] {
  const out: VerificationLine[] = [];
  for (const v of b.verifications ?? []) {
    if (!v || typeof v !== "object") continue;
    const r = v as Record<string, unknown>;
    const who = typeof r.who === "string" ? r.who : null;
    if (!who) continue;
    out.push({ who, layer: typeof r.layer === "string" ? r.layer : null, date: typeof r.date === "string" ? r.date : null });
  }
  return out;
}
export interface FinishedEvent extends ActivityLine { github: string; }
// Every recorded activity event across contributors, newest first. Dated
// events come first, newest date first; events with no recorded date follow,
// in the order they are written down.
export const finishedEvents: FinishedEvent[] = boardEntries
  .flatMap(e => e.activity.map(a => ({ ...a, github: e.github })))
  .sort((a, b) => (a.date === b.date ? 0 : a.date ? (b.date ? (a.date < b.date ? 1 : -1) : -1) : 1));
export const jurisdictions: Jurisdiction[] = [
  { slug: "federal", name: "Federal", repoName: "lean-canadian-law", status: "Done", repoUrl: "https://github.com/richardsondx/lean-canadian-law", note: "Every federal Act and regulation in force, in English and French, plus the Constitution Acts and the Charter." },
  { slug: "ontario", name: "Ontario", repoName: "lean-ontario-law", status: "Done", repoUrl: "https://github.com/richardsondx/lean-ontario-law", note: "Ontario statutes and regulations, built the same way as the federal part: a tool writes them, a checker checks them." },
  { slug: "alberta", name: "Alberta", repoName: "lean-alberta-law", status: "Done", repoUrl: "https://github.com/richardsondx/lean-alberta-law", note: "Alberta statutes and regulations, built the same way as the federal part: a tool writes them, a checker checks them." },
  { slug: "british-columbia", name: "British Columbia", repoName: "lean-british-columbia-law", status: "In progress", repoUrl: null, note: "The British Columbia build is running. Its repo links here once it exists." },
  ...[["quebec","Quebec","lean-quebec-law"],["manitoba","Manitoba","lean-manitoba-law"],["saskatchewan","Saskatchewan","lean-saskatchewan-law"],["nova-scotia","Nova Scotia","lean-nova-scotia-law"],["new-brunswick","New Brunswick","lean-new-brunswick-law"],["newfoundland-and-labrador","Newfoundland and Labrador","lean-newfoundland-law"],["prince-edward-island","Prince Edward Island","lean-pei-law"],["yukon","Yukon","lean-yukon-law"],["northwest-territories","Northwest Territories","lean-northwest-territories-law"],["nunavut","Nunavut","lean-nunavut-law"]].map(([slug,name,repoName])=>({slug,name,repoName,status:"Not started",repoUrl:null,note:"Not started yet. Each place gets its own public code home, built one at a time, in the order listed in the federal repo."})),
];
export const contributionTypes = [
  { name: "Write a block of rules", detail: "Take a block, work out what every term in it means, write the test cases first, draft the rules, and have someone else read the result over.", href: "/contribute" },
  { name: "Read it over a second time", detail: "A fresh agent goes through every rule in the block and compares it with the full text of the law, one thing at a time: what kind of rule it is, who it covers, the conditions, the amounts, the formula, and the overrides.", href: "/contribute" },
  { name: "A second check by a different kind of AI", detail: "A model from a different family than the one that wrote the block checks the finished work, without seeing how the writer reasoned. Of all the checks, this is the one the project trusts most.", href: "/contribute" },
  { name: "Try to break it", detail: "An agent gets only the list of mistakes we already know about, and tries to find one of them hiding in the rules. We plant mistakes on purpose to see how many this catches.", href: "/contribute" },
  { name: "Settle a disagreement", detail: "When two readings of the same rule disagree, an agent from a different model family decides between them, using only the evidence both sides quoted.", href: "/contribute" },
  { name: "Test cases worked out by hand", detail: "Work examples out by hand from the law itself, including the edge cases where a formula changes: the floors, the cut-off points, the thresholds.", href: "/contribute" },
  { name: "The list of known mistakes", detail: "Every mistake we confirm goes on this list (docs/error-patterns.md) before its block can close, so the next run looks for it on its own.", href: "/contribute" },
  { name: "Compare the English and French versions", detail: "Put the English and French versions of the same provision side by side and check they say the same thing, the way the Supreme Court did in R. v. Daoust. If a run skips this, it says so, and the French side is marked not checked.", href: "/contribute" },
  { name: "The law as it stood on a past date", detail: "Write a rule the way it read on an earlier date. Courts decide cases by the law as it stood on the day in question, not by today's version.", href: "/contribute" },
  { name: "Check a bill before it passes", detail: "Run the shape checks on a bill while it is still a bill. We did this for Bill C-43: 71 clauses, 276 changes, 128 new links checked, none left unresolved.", href: "/contribute" },
];
export const layers = [
  ["Step 0","Machine checks and the proof checker","Quotes and override words are checked as exact matches in the official law files. The Lean proof checker checks every proof."],
  ["Step 1","Nothing left out","Three scans: every override phrase, every defined term used, and every dollar amount, percentage, and fraction in the text must be carried by a rule. On the first Canada Workers Benefit draft, before fixes, this step flagged all 17 known mistakes."],
  ["Step 2","Hand-worked test cases","Cases worked out on their own from the law, then run in Lean. Cases from the middle of a range only do not count: the edge values are the test."],
  ["Step 3","Second reading","A fresh agent reads every part of every rule against the full text. The first stage measured 17 mistakes in 328 fields, about 5 mistakes in every 100 fields."],
  ["Step 4","A different kind of AI checks again","A model from a different family checks the block again, blind to the earlier decisions. A block cannot close on a same-family check alone."],
  ["Step 5","Trying to break it","An agent with the list of known mistakes tries to break the rules. We plant known mistakes and write down how many each step catches."],
  ["Step 6","Settling disagreements","Disagreements are settled on the quoted evidence. A question that cannot be settled is published on the rule as an open question, not decided in silence."],
  ["Step 7","Corrections from the public","Outside readers check the published lists of mistakes against the law. Every confirmed finding goes into CORRECTIONS.md and the list of known mistakes."],
];
