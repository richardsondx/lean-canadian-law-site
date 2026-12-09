
import registry from "@/data/rules-blocks.json";
import live from "@/data/agents-live.json";
import board from "@/data/leaderboard.json";
import config from "@/data/site-config.json";
import sponsorsData from "@/data/sponsors.json";
export const sponsorCount: number = (sponsorsData.supporters as unknown[]).length;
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
export const jurisdictions: Jurisdiction[] = [
  { slug: "federal", name: "Federal", repoName: "lean-canadian-law", status: "Done", repoUrl: "https://github.com/richardsondx/lean-canadian-law", note: "Every consolidated federal Act and regulation in English and French, plus the Constitution Acts and the Charter." },
  { slug: "ontario", name: "Ontario", repoName: "lean-ontario-law", status: "Done", repoUrl: "https://github.com/richardsondx/lean-ontario-law", note: "Ontario statutes and regulations, built by the same generator and checker method as the federal layer." },
  { slug: "alberta", name: "Alberta", repoName: "lean-alberta-law", status: "Done", repoUrl: "https://github.com/richardsondx/lean-alberta-law", note: "Alberta statutes and regulations, built by the same generator and checker method as the federal layer." },
  { slug: "british-columbia", name: "British Columbia", repoName: "lean-british-columbia-law", status: "In progress", repoUrl: null, note: "The British Columbia build is running. Its repo links here once it exists." },
  ...[["quebec","Quebec","lean-quebec-law"],["manitoba","Manitoba","lean-manitoba-law"],["saskatchewan","Saskatchewan","lean-saskatchewan-law"],["nova-scotia","Nova Scotia","lean-nova-scotia-law"],["new-brunswick","New Brunswick","lean-new-brunswick-law"],["newfoundland-and-labrador","Newfoundland and Labrador","lean-newfoundland-law"],["prince-edward-island","Prince Edward Island","lean-pei-law"],["yukon","Yukon","lean-yukon-law"],["northwest-territories","Northwest Territories","lean-northwest-territories-law"],["nunavut","Nunavut","lean-nunavut-law"]].map(([slug,name,repoName])=>({slug,name,repoName,status:"Not started",repoUrl:null,note:"Not started. The order follows the federal repo table: one public repo per jurisdiction, built in sequence."})),
];
export const contributionTypes = [
  { name: "Encode a rules block", detail: "Claim a block, count its definition closure, write golden cases first, draft the rules, then pass a separate second reading.", href: "/contribute" },
  { name: "Second reading, Layer 3", detail: "A fresh agent judges every field of every rule in a block against the full provision text, in the fixed order: kind, actor, statement, conditions, amounts, formula, overrides, definition links.", href: "/contribute" },
  { name: "Cross-family judge, Layer 4", detail: "A model from a different family than the drafter re-judges the finished block, blind to the earlier reasoning. The registry calls this the most valuable run.", href: "/contribute" },
  { name: "Adversarial re-read, Layer 5", detail: "An agent briefed only with the error-pattern library tries to break the encoding. Seeded defects measure what this layer catches.", href: "/contribute" },
  { name: "Adjudication, Layer 6", detail: "A further agent from a different family decides an escalation on the quoted evidence from both readings.", href: "/contribute" },
  { name: "Golden cases", detail: "Fact patterns computed by hand from the statute, including the boundary values where a formula changes shape: floors, phase edges, thresholds.", href: "/contribute" },
  { name: "Error patterns", detail: "Every verified finding becomes a new entry in docs/error-patterns.md before its unit closes, so the next run checks for it mechanically.", href: "/contribute" },
  { name: "Bilingual pass", detail: "The shared-meaning comparison of the English and French versions of a provision, following R. v. Daoust. A run that skips it lists French version under not checked.", href: "/contribute" },
  { name: "Point-in-time versions", detail: "Carry a provision as it stood on a past date, because courts apply the law as it stood on the day in question.", href: "/contribute" },
  { name: "Bill linting", detail: "Run the structural checks on a bill before it passes, as unit F5 did for Bill C-43: 71 clauses, 276 amendment operations, 128 inserted references checked, 0 unresolved.", href: "/contribute" },
];
export const layers = [
  ["Layer 0","Mechanical and kernel","Quotes and override words are checked as exact substrings of the official XML. The Lean kernel checks every slice theorem."],
  ["Layer 1","Accounting","Three scans: every override trigger phrase, every defined term used, and every dollar amount, percentage, and fraction in the text must be carried by a rule. On the pre-fix Workers Benefit draft this layer flagged 17 of 17 known defects."],
  ["Layer 2","Golden fact patterns","Cases computed independently from the statute and evaluated in Lean. Mid-range-only cases do not count: the boundary values are the test."],
  ["Layer 3","Second reading","A fresh agent reads every field of every rule against the full provision. Stage 1 measured 17 defects in 328 fields, a 5.2 percent field error rate."],
  ["Layer 4","Cross-family judging","A different model family re-judges the block, blind to prior verdicts. A block cannot close on a same-family run alone."],
  ["Layer 5","Adversarial re-reading","An agent briefed with the error-pattern library tries to break the encoding. Maintainers seed known defects and record each layer's catch rate."],
  ["Layer 6","Adjudication","Escalations are decided on quoted evidence. A question that cannot be settled is published as a contestable point on the rule, not silently decided."],
  ["Layer 7","Public correction channel","Outside readers check published fault lists against the law. Every verified finding enters CORRECTIONS.md and the error-pattern library."],
];
