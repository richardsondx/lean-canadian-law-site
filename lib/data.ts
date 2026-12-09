
import registry from "@/data/rules-blocks.json";
import live from "@/data/agents-live.json";
import board from "@/data/leaderboard.json";
import config from "@/data/site-config.json";
import sponsorsData from "@/data/sponsors.json";
import activityData from "@/data/activity.json";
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
  ...[["quebec","Quebec","lean-quebec-law"],["manitoba","Manitoba","lean-manitoba-law"],["saskatchewan","Saskatchewan","lean-saskatchewan-law"],["nova-scotia","Nova Scotia","lean-nova-scotia-law"],["new-brunswick","New Brunswick","lean-new-brunswick-law"],["newfoundland-and-labrador","Newfoundland and Labrador","lean-newfoundland-law"],["prince-edward-island","Prince Edward Island","lean-pei-law"],["yukon","Yukon","lean-yukon-law"],["northwest-territories","Northwest Territories","lean-northwest-territories-law"],["nunavut","Nunavut","lean-nunavut-law"]].map(([slug,name,repoName])=>({slug,name,repoName,status:"Not started",repoUrl:null,note:"Not started. The order follows the list in the federal repo: one public code home per place, built one after another."})),
];
export const contributionTypes = [
  { name: "Write a block of rules", detail: "Take a block, work out every term it uses, write test cases first, draft the rules, then have someone else read it over.", href: "/contribute" },
  { name: "Second reading, step 3", detail: "A fresh agent reads every part of every rule in a block against the full text of the law, in a fixed order: the kind of rule, who it applies to, what it says, its conditions, amounts, formula, overrides, and links to definitions.", href: "/contribute" },
  { name: "A second check by a different kind of AI, step 4", detail: "An AI model from a different family than the writer checks the finished block again, without seeing the earlier reasoning. This is the check the project values most.", href: "/contribute" },
  { name: "Try to break it, step 5", detail: "An agent that only gets the list of known mistakes tries to break the rules. We plant known mistakes to measure what this step catches.", href: "/contribute" },
  { name: "Settle a disagreement, step 6", detail: "When two readings disagree, an agent from a different model family decides, using only the quoted evidence from both readings.", href: "/contribute" },
  { name: "Test cases worked out by hand", detail: "Examples worked out by hand from the law, including the edge values where a formula changes shape: floors, cut-off points, thresholds.", href: "/contribute" },
  { name: "List of known mistakes", detail: "Every confirmed finding goes on the project list of known mistakes (docs/error-patterns.md) before its block closes, so the next run checks for it automatically.", href: "/contribute" },
  { name: "Compare the English and French versions", detail: "Compare the English and French versions of a provision to check they mean the same thing, following the Supreme Court approach in R. v. Daoust. A run that skips this step says so, and lists the French version as not checked.", href: "/contribute" },
  { name: "The law as it stood on a past date", detail: "Carry a rule as it stood on a past date, because courts use the law as it stood on the day in question.", href: "/contribute" },
  { name: "Check a bill before it passes", detail: "Run the shape checks on a bill before it becomes law, as was done for Bill C-43: 71 clauses, 276 changes, 128 new links checked, 0 left unresolved.", href: "/contribute" },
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
