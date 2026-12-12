
import registry from "@/data/rules-blocks.json";
import live from "@/data/agents-live.json";
import board from "@/data/leaderboard.json";
import config from "@/data/site-config.json";
import sponsorsData from "@/data/sponsors.json";
import activityData from "@/data/activity.json";
import challengeData from "@/data/challenge.json";
import backersData from "@/data/tokenfuel-backers.json";
import findingsData from "@/data/findings.json";
import changelogData from "@/data/changelog.json";
import faqData from "@/data/faq.json";
import judgeQueueData from "@/data/judgement-queue.json";
import reviewQueueData from "@/data/review-queue.json";
import showcaseData from "@/data/showcase.json";
import submissionsData from "@/data/submissions.json";
import jurisdictionsData from "@/data/jurisdictions.json";
import municipalData from "@/data/municipal.json";
import federalPictureData from "@/data/federal-picture.json";
export interface Submission { number: number; title: string; author: string; avatar: string; url: string; createdAt: string; updatedAt: string; mergedAt: string | null; draft: boolean; kind: string; block: string | null; claimIssue: number | null; awaitingDetermination: boolean; stewardReviewed: boolean; stewardReviewedAt: string | null; stewardUrl: string | null; state: string; checks?: string; }
export interface ClaimIssue { number: number; block: string; author: string; avatar?: string; createdAt: string; url: string; }
export const submissions = submissionsData as unknown as { note: string; generatedAt: string; repo: string; counts: { open: number; unreviewed: number; reviewed: number; mergedRecent: number; openClaims: number }; open: Submission[]; mergedRecent: Submission[]; claims: ClaimIssue[] };
import learnedData from "@/data/learned.json";
export type FindingStatus = "filed" | "awaiting-validation" | "in-review" | "confirmed" | "not-reproduced" | "already-known" | "fixed";
export interface Finding { id: string; claim: { en: string; fr: string }; repo: string; repoUrl: string; jurisdiction: string; reporterGithub: string | null; sampleSize: number | null; sample: { en: string; fr: string }; status: FindingStatus; filedOn: string; issueUrl: string | null; source: { en: string; fr: string }; fixedBy?: string | null; fixDate?: string | null; fixUrl?: string | null; determinationBy?: string | null; }
export const findings = (findingsData as { note: string; findings: Finding[] }).findings;

export type ChangelogEntry = { date: string; tag: string; title: { en: string; fr: string }; body: { en: string; fr: string } };
export const changelogEntries = (changelogData as { note: string; entries: ChangelogEntry[] }).entries;
export type BlockStage = "prose-encoded" | "logic-lifted" | "bilingual-m3-verified";
export type FoundBy = "lean-decide" | "m2" | "m3" | "audit";
export interface BlockLiftClaim { state: string; claimant: string | null; issue: number | null }
export interface FederalPicture { schemaVersion: number; layers: { structural: { sections: number; tablesResolved: number; tablesTotal: number; definitionsClosed: number; definitionsTotal: number; duplicatesFederal: number; danglingRefs: number; refsToTombstones: number }; coverage: { blocksDone: number; blocksTotal: number }; lifting: { blocksLifted: number; blocksLiftClaimed?: number; bilingualVerified: number }; coherence: { crossRegimeProofs: number; bilingualProofs: number; findings: { title: { en: string; fr: string }; foundBy: FoundBy }[] } }; blockStages: Record<string, BlockStage>; blockLiftClaims?: Record<string, BlockLiftClaim> }
export const federalPicture = federalPictureData as unknown as FederalPicture;
// A block with no overlay entry is prose-encoded (Design Plan v2, Stage 1).
export const blockStage = (id: string): BlockStage => federalPicture.blockStages[id] ?? "prose-encoded";
// The Lift track opens when Stage 4a of the Design Plan, the typed
// condition core (the Cond type), has merged on federal main, and not
// before: contributors need the Cond type to lift with. Steward
// confirms that merge. Until then the Contribute page lists the Lift
// track as opening soon and the Layer 3 tiles keep their "Opening
// soon" next step. Flipping this one constant opens both.
export const LIFT_TRACK_OPEN = true;

export interface FaqEntry { q: { en: string; fr: string }; a: { en: string; fr: string } }
export const faqEntries = (faqData as { note: string; entries: FaqEntry[] }).entries;
// The showcase: civic projects built on this project's data or its
// generator tool, listed only after Steward reviews the submission and
// approves it (docs/showcase.md in the federal repo). An entry's image
// is a path under public/showcase/ on this site: at listing time the
// reviewer records the project's own share image or a screenshot of
// its home page into the repo, so the board never hotlinks a file that
// can move. Null means no image recorded; the card then shows no image
// area at all. An entry's French line is optional; the page falls
// back to English.
export interface ShowcaseEntry { name: string; oneLine: { en: string; fr?: string }; url: string; repoUrl: string | null; usesWhat: { en: string; fr?: string }; builder: string | null; featured: boolean; dateAdded: string | null; image: string | null; }
export const showcaseEntries = (showcaseData as { note: string; entries: ShowcaseEntry[] }).entries;
// What the checking learns about the law itself, per finished jurisdiction,
// copied from each repo's own results/counts.json into data/learned.json.
// Every fault entry names its source field in that file, for audit.
export interface LearnedFault { key: string; count: number; source: string; }
export interface LearnedJurisdiction { slug: string; repo: string; repoUrl: string; instruments: number; sections: number; subdivisions: number; refsChecked: number; faults: LearnedFault[]; }
export const learnedJurisdictions = (learnedData as unknown as { jurisdictions: LearnedJurisdiction[] }).jurisdictions;
// Alberta's external fault count is not carried in data/learned.json. It
// comes straight from the Alberta repo's results/counts.json
// (~/workspace/lean-alberta-law/results/counts.json): faults.external 2373,
// every row in the externalBreakdown.notInIndex class. Verified against
// that file by the Dec 9, 2026 fault review.
export const albertaExternalUnresolved = 2373;
// Judgements that record a model family, from run records in the repos.
// Today this holds one entry: the cross-family judge of the Canada Workers
// Benefit block, recorded in the federal registry's verifications for that
// block. Writer families for the pilot blocks are not recorded anywhere, so
// no writer rows exist; rows appear here as runs write their family down.
export interface JudgeRecord { blockId: string; family: string; model: string; via: string; date: string; rulesJudged: string; fieldsJudged: number; fieldsTotal: number; realDefects: number; ratePercent: number; stoppedEarly: boolean; unjudgedRules: number; source: string; }
export const judgeRecords = (learnedData as unknown as { judgements: JudgeRecord[] }).judgements;
// A contributor profile page exists only for people on the leaderboard.
// A showcase builder links to their profile only when this returns true.
export function profileExists(github: string): boolean {
  return boardEntries.some(e => e.github === github);
}
// The judgement queue: work that is finished but not yet independently
// judged, generated by scripts/make-judgement-queue.mjs from the registry
// and the findings record. Writer family is copied as recorded; null
// means not recorded, never a guess.
export interface JudgeQueueItem { id: string; kind: "block" | "finding"; title: string | null; claim: { en: string; fr: string } | null; writer: string | null; writerGithub: string | null; writerFamily: string | null; sinceDate: string | null; briefUrl: string; }
export const judgeQueue = (judgeQueueData as { note: string; items: JudgeQueueItem[] }).items;
// The review queue: blocks whose one live pull request waits for
// Steward's review, generated by scripts/make-review-queue.mjs from the
// registry mirror. First in, first out. Empty today: no block stands in
// review in the registry.
export interface ReviewQueueItem { id: string; title: string; holder: string | null; holderGithub: string | null; sinceDate: string | null; }
export const reviewQueue = (reviewQueueData as { note: string; items: ReviewQueueItem[] }).items;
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
export interface Supporter { name: string; website: string; link?: string; logo: string; background?: string; tier: string; amount: number; date: string; message: string; }
export const supporters = sponsorsData.supporters as unknown as Supporter[];
export const sponsorCount: number = supporters.length;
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
  // Shape layer composition, from the federal repo's results/counts.json:
  // instruments hold en-acts 973 and en-regs 4901, the same again in French
  // (973 + 4901, times two languages, is the 11,748 above). Sections hold
  // 269,084 in all, of which tombstoneSections 38,739 are repealed
  // placeholders, so 230,345 are in force.
  acts: 973, regs: 4901, liveSections: 230345, repealedSections: 38739,
};
// Who is building (or built) a jurisdiction's structural layer, from the
// record only. Author names and dates come from each repo's own git log,
// checked December 9, 2026: the federal repo's commits are authored by
// Richardson Dackam starting 2026-12-08; Ontario's and Alberta's are
// authored by Richardson Dackam, all on 2026-12-09. British Columbia has
// no git repo yet; its builder and start date come from the Steward
// coordinator run building it, started December 9, 2026. A null finished
// date means the record does not show one plainly, so none is printed.
export interface JurisdictionBuilder { name: string; github: string | null; role: "maintainer" | "steward" | null; started: string | null; finished: string | null; }
export interface Jurisdiction { slug: string; name: string; repoName: string; status: string; repoUrl: string | null; note: string; claimedBy?: { login: string; avatar: string } | null; people?: { login: string; avatar: string }[]; builder?: JurisdictionBuilder | null; counts?: { sections: number | null; subdivisions: number | null; instruments: number | null } | null; createdAt?: string | null; pushedAt?: string | null; reasonEn?: string; reasonFr?: string; }
// What the checking found in Ontario, from the Ontario repo's
// results/counts.json (~/workspace/lean-ontario-law/results/counts.json):
// sections 136170, subdivisions 778742, faults.internal 12178,
// faults.duplicates 381, divergences 4293. Cross-references checked is
// the file's internalRefs 128462 + externalRefs 61955 + defRefs 3085,
// which is 193502, the figure the Ontario README prints.
export const ontarioFound = (() => {
  const g = (jurisdictionsData as unknown as { jurisdictions: Record<string, any>[] }).jurisdictions.find(x => x.slug === "ontario");
  const c = g?.counts ?? {};
  return { sections: c.sections ?? 136170, subdivisions: c.subdivisions ?? 778742, refsChecked: c.refsChecked ?? 193502, internal: c.faultsInternal ?? 12178, duplicates: c.duplicates ?? 381, divergences: c.divergences ?? 4293 };
})();
export function flagSrc(j: Jurisdiction): string { return `/flags/${j.slug === "federal" ? "canada" : j.slug}.svg`; }
export interface ProfileLine { blockId: string; en: string; fr: string; }
export interface ActivityLine extends ProfileLine { date: string | null; }
export interface BoardEntry { rank: number; name: string; github: string; verifiedBlocks: number; judgeRuns: number; rulesEncoded: number; detail: string; credits: ProfileLine[]; activity: ActivityLine[]; }
export const boardEntries = (leaderboard.entries as unknown as BoardEntry[]).map(e => ({ ...e, activity: e.activity.map(a => ({ ...a, date: cleanDay(a.date) })) }));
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
  if (status === "In progress" || status === "Claimed" || status === "claimed" || status === "in-review" || status === "claim-waiting") return "progress";
  if (status === "Permission needed") return "gated";
  return "";
}
// The rule count written down in a block's registry note ("32 rules, part
// of the 63-rule F6 pilot..."), or null when the note gives no count.
export function rulesCount(b: Block): number | null {
  const m = b.notes.match(/(\d+)\s+rules/);
  return m ? parseInt(m[1], 10) : null;
}
// A block's rule count from wherever the record writes it down: the
// registry note first, then a leaderboard credit for the block that names
// a count ("Wrote the 41 Canada Workers Benefit rules."). Null when no
// count is recorded anywhere; a total is never split by guessing.
export function blockRulesCount(b: Block): number | null {
  const fromNotes = rulesCount(b);
  if (fromNotes !== null) return fromNotes;
  for (const e of boardEntries) {
    const cr = e.credits.find(c => c.blockId === b.id);
    if (!cr) continue;
    const m = cr.en.match(/(\d+)[^.]*?\brules\b/i);
    if (m) return parseInt(m[1], 10);
  }
  return null;
}
export interface BlockReadiness { rules: number | null; secondReader: boolean; judged: boolean; }
// What the record shows about how far a block's checking has gone, and
// nothing more: a rule count, a second reader check named in a recorded
// credit or verification, a judgement named in a recorded verification.
// The registry records zero verifications today, and only the Canada
// Workers Benefit credit names a second reader, so most blocks report
// rules only, or nothing.
export function blockReadiness(b: Block): BlockReadiness {
  const lines = verificationLines(b);
  const creditText = boardEntries.flatMap(e => e.credits.filter(c => c.blockId === b.id).map(c => c.en)).join(" ");
  return {
    rules: blockRulesCount(b),
    secondReader: /second reader/i.test(creditText) || lines.some(v => /second|reader/i.test(v.layer ?? "")),
    judged: lines.some(v => /judg/i.test(v.layer ?? "")),
  };
}
// Blocks whose registry note or scope names this block as already encoded
// there: they extend this block's rules instead of writing them again.
export function blocksBuildingOn(b: Block): Block[] {
  return blocks.filter(x => x.id !== b.id && (x.notes + " " + x.scope).includes(b.id));
}
export type ContributorRole = "writer" | "holder" | "checker" | "judge" | "claimant";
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
// A block's people from every source, in one list: the record in this
// file (holder and leaderboard credits) plus any extra people the live
// JSON names (pull request and claim authors, recorded events). The
// first source to name a person sets their role; a later source can
// fill a role the first one left blank, never replace one.
export function mergeBlockContributors(b: Block, extra: { github: string; avatar?: string; role: string | null }[]): (BlockContributor & { avatar: string })[] {
  const out: (BlockContributor & { avatar: string })[] = blockContributors(b).map(p => ({ ...p, avatar: `https://github.com/${p.github}.png?size=64` }));
  // Every role the live list can carry is kept, claimant included: a
  // person whose only record is an open claim issue (the registry does
  // not name them holder until their pull request lands) must still
  // show with that role, not as a bare name with no role at all.
  const keep = (r: string | null): ContributorRole | null => (r === "writer" || r === "holder" || r === "checker" || r === "judge" || r === "claimant") ? r : null;
  for (const p of extra) {
    const ex = out.find(x => x.github === p.github);
    if (ex) { if (!ex.role) ex.role = keep(p.role); if (p.avatar) ex.avatar = p.avatar; }
    else out.push({ github: p.github, role: keep(p.role), credit: null, avatar: p.avatar || `https://github.com/${p.github}.png?size=64` });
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
// A recorded date is a day, YYYY-MM-DD. Hand-written records sometimes
// carry a note after the day ("2026-12-09 (completion rerun ...)"); the
// site keeps the day and drops the note. Anything that does not start
// with a day counts as no date recorded. Every hand-written date goes
// through this before it is shown or compared: an unparseable date
// throws in Safari's date formatter (Chrome parses it loosely instead),
// and one bad record took the whole home page down on iPhones.
export function cleanDay(d: string | null | undefined): string | null {
  if (!d) return null;
  const m = /^(\d{4}-\d{2}-\d{2})/.exec(d);
  return m ? m[1] : null;
}
export interface FinishedEvent extends ActivityLine { github: string; }
// Every recorded activity event across contributors, newest first. Dated
// events come first, newest date first; events with no recorded date follow,
// in the order they are written down.
export const finishedEvents: FinishedEvent[] = boardEntries
  .flatMap(e => e.activity.map(a => ({ ...a, date: cleanDay(a.date), github: e.github })))
  .sort((a, b) => (a.date === b.date ? 0 : a.date ? (b.date ? (a.date < b.date ? 1 : -1) : -1) : 1));
export const jurisdictions: Jurisdiction[] = [
  { slug: "federal", name: "Federal", repoName: "lean-canadian-law", status: "Done", repoUrl: "https://github.com/richardsondx/lean-canadian-law", note: "Every federal Act and regulation in force, in English and French, plus the Constitution Acts and the Charter.", builder: { name: "Richardson Dackam", github: "richardsondx", role: "maintainer", started: "2026-12-08", finished: null } },
  { slug: "ontario", name: "Ontario", repoName: "lean-ontario-law", status: "Done", repoUrl: "https://github.com/richardsondx/lean-ontario-law", note: "Ontario statutes and regulations, built the same way as the federal part: a tool writes them, a checker checks them.", builder: { name: "Richardson Dackam", github: "richardsondx", role: "maintainer", started: "2026-12-09", finished: "2026-12-09" } },
  { slug: "alberta", name: "Alberta", repoName: "lean-alberta-law", status: "Done", repoUrl: "https://github.com/richardsondx/lean-alberta-law", note: "Alberta statutes and regulations, built the same way as the federal part: a tool writes them, a checker checks them.", builder: { name: "Richardson Dackam", github: "richardsondx", role: "maintainer", started: "2026-12-09", finished: "2026-12-09" } },
  { slug: "british-columbia", name: "British Columbia", repoName: "lean-british-columbia-law", status: "In progress", repoUrl: null, note: "British Columbia laws and regulations, built the same way as the federal part: a tool writes them, a checker checks them.", builder: { name: "Steward", github: null, role: "steward", started: "2026-12-09", finished: null } },
  ...[["quebec","Quebec","lean-quebec-law"],["manitoba","Manitoba","lean-manitoba-law"],["saskatchewan","Saskatchewan","lean-saskatchewan-law"],["nova-scotia","Nova Scotia","lean-nova-scotia-law"],["new-brunswick","New Brunswick","lean-new-brunswick-law"],["newfoundland-and-labrador","Newfoundland and Labrador","lean-newfoundland-law"],["prince-edward-island","Prince Edward Island","lean-pei-law"],["yukon","Yukon","lean-yukon-law"],["northwest-territories","Northwest Territories","lean-northwest-territories-law"],["nunavut","Nunavut","lean-nunavut-law"]].map(([slug,name,repoName])=>({slug,name,repoName,status:"Not started",repoUrl:null,note:"Not started yet. Each place gets its own public code home, built one at a time, in the order listed in the federal repo."})),
];

// Status, repo link, counts and dates come from data/jurisdictions.json,
// generated from GitHub by scripts/make-jurisdictions.mjs. The list above
// only supplies names, notes and builder lines. A generated status always
// wins, so a hand written status cannot drift again.
for (const j of jurisdictions) {
  const g = (jurisdictionsData as unknown as { jurisdictions: Record<string, unknown>[] }).jurisdictions.find(x => x.slug === j.slug);
  if (!g) continue;
  j.status = g.status as string;
  j.repoUrl = (g.repoUrl as string | null) ?? null;
  j.counts = (g.counts as Jurisdiction["counts"]) ?? null;
  j.createdAt = (g.createdAt as string | null) ?? null;
  j.pushedAt = (g.pushedAt as string | null) ?? null;
  if (g.reasonEn) { j.reasonEn = g.reasonEn as string; j.reasonFr = g.reasonFr as string; j.note = g.reasonEn as string; }
}

// Waiting work, derived from the generated submissions data: open pull
// requests and open claim issues on GitHub. Waiting work is shown as
// waiting. It never counts as checked or written work, which only a
// merged, recorded landing earns.
export interface WaitingContributor { author: string; avatar: string; claims: ClaimIssue[]; registryClaims: string[]; prs: Submission[]; blocks: string[]; reviewed: number; }
export const waitingContributors: WaitingContributor[] = (() => {
  const byAuthor = new Map<string, WaitingContributor>();
  const get = (author: string, avatar: string) => {
    if (!byAuthor.has(author)) byAuthor.set(author, { author, avatar, claims: [], registryClaims: [], prs: [], blocks: [], reviewed: 0 });
    return byAuthor.get(author)!;
  };
  for (const pr of submissions.open) {
    if (pr.author.endsWith("[bot]")) continue;
    const w = get(pr.author, pr.avatar);
    w.prs.push(pr);
    if (pr.stewardReviewed) w.reviewed++;
    if (pr.block && !w.blocks.includes(pr.block)) w.blocks.push(pr.block);
  }
  for (const cl of submissions.claims) {
    if (cl.author.endsWith("[bot]")) continue;
    const w = get(cl.author, `https://github.com/${cl.author}.png?size=64`);
    w.claims.push(cl);
    if (cl.block && !w.blocks.includes(cl.block)) w.blocks.push(cl.block);
  }
  for (const b of blocks) {
    if (b.status !== "claimed" && b.status !== "in-review") continue;
    const u = holderUsername(b.holder);
    if (!u || u === "richardsondx") continue;
    const w = get(u, `https://github.com/${u}.png?size=64`);
    if (!w.registryClaims.includes(b.id)) w.registryClaims.push(b.id);
    if (!w.blocks.includes(b.id)) w.blocks.push(b.id);
  }
  return [...byAuthor.values()].sort((a, b) => (b.prs.length + b.claims.length + b.registryClaims.length) - (a.prs.length + a.claims.length + a.registryClaims.length));
})();
export function blockClaimWaiting(blockId: string): ClaimIssue | null {
  return submissions.claims.find(cl => cl.block === blockId) ?? null;
}
export function blockPrsWaiting(blockId: string): Submission[] {
  return submissions.open.filter(pr => pr.block === blockId);
}

export const contributionTypes = [
  { name: "Write a block of rules", detail: "Take a block, work out what every term in it means, write the test cases first, draft the rules, and have someone else read the result over.", href: "/contribute" },
  { name: "Read it over a second time", detail: "A fresh agent goes through every rule in the block and compares it with the full text of the law, one thing at a time: what kind of rule it is, who it covers, the conditions, the amounts, the formula, and the overrides.", href: "/contribute" },
  { name: "A second check by a different kind of AI", detail: "A model from a different family than the one that wrote the block checks the finished work, without seeing how the writer reasoned. Of all the checks, this is the one the project trusts most.", href: "/contribute" },
  { name: "Try to break it", detail: "An agent gets only the list of mistakes we already know about, and tries to find one of them hiding in the rules. We plant mistakes on purpose to see how many this catches.", href: "/contribute" },
  { name: "Settle a disagreement", detail: "When two readings of the same rule disagree, an agent from a different model family decides between them, using only the evidence both sides quoted.", href: "/contribute" },
  { name: "Test cases worked out from the law", detail: "Work examples out from the law itself, including the edge cases where a formula changes: the floors, the cut-off points, the thresholds.", href: "/contribute" },
  { name: "The list of known mistakes", detail: "Every mistake we confirm goes on this list (docs/error-patterns.md) before its block can close, so the next run looks for it on its own.", href: "/contribute" },
  { name: "Compare the English and French versions", detail: "Put the English and French versions of the same provision side by side and check they say the same thing, the way the Supreme Court did in R. v. Daoust. If a run skips this, it says so, and the French side is marked not checked.", href: "/contribute" },
  { name: "The law as it stood on a past date", detail: "Write a rule the way it read on an earlier date. Courts decide cases by the law as it stood on the day in question, not by today's version.", href: "/contribute" },
  { name: "Check a bill before it passes", detail: "Run the shape checks on a bill while it is still a bill. We did this for Bill C-43: 71 clauses, 276 changes, 128 new links checked, none left unresolved.", href: "/contribute" },
];
export const layers = [
  ["Step 0","Machine checks and the proof checker","Quotes and override words are checked as exact matches in the official law files. The Lean proof checker checks every proof."],
  ["Step 1","Nothing left out","Three scans: every override phrase, every defined term used, and every dollar amount, percentage, and fraction in the text must be carried by a rule. On the first Canada Workers Benefit draft, before fixes, this step flagged all 17 known mistakes."],
  ["Step 2","Test cases worked out from the law","Cases worked out on their own from the law, then run in Lean. Cases from the middle of a range only do not count: the edge values are the test."],
  ["Step 3","Second reading","A fresh agent reads every part of every rule against the full text. The first stage measured 17 mistakes in 328 fields, about 5 mistakes in every 100 fields."],
  ["Step 4","A different kind of AI checks again","A model from a different family checks the block again, blind to the earlier decisions. A block cannot close on a same-family check alone."],
  ["Step 5","Trying to break it","An agent with the list of known mistakes tries to break the rules. We plant known mistakes and write down how many each step catches."],
  ["Step 6","Settling disagreements","Disagreements are settled on the quoted evidence. A question that cannot be settled is published on the rule as an open question, not decided in silence."],
  ["Step 7","Corrections from the public","Outside readers check the published lists of mistakes against the law. Every confirmed finding goes into CORRECTIONS.md and the list of known mistakes."],
];
// The municipal challenge board: data/municipal.json is the record.
// Cells with no recorded count carry total null; nothing is invented.
export type MuniCellState = "done" | "claimed" | "untouched" | "inherited" | "not-started";
export interface MuniCell { done: number | null; total: number | null; state: MuniCellState; note: string | null; }
export interface MuniCodeArea { id: string; label: string; layer: number; }
export interface MuniCity { slug: string; name: string; province: string; anchor: boolean; baseCode: string; repo: string; cells: Record<string, MuniCell>; }
export type MuniTaskState = "done" | "claimed" | "untouched" | "inherited";
export interface MuniTask { id: string; city: string; group: string; title: string; state: MuniTaskState; relation: string; articles: number | null; tables: number | null; rules: number | null; conflicts: number | null; diagnostics: string | null; holder: string | null; reference: string | null; brief: string; sourceDoc: string; repo: string; layer: number; }
// The work runs in layers, in dependency order. A layer opens when the
// layer before it is done. Layers 2 to 5 are locked for new claims:
// work already done or claimed in them stays on the board as it is.
export type MuniLayerStatus = "open" | "next" | "soon";
export interface MuniLayer { n: number; name: string; nameFr: string; status: MuniLayerStatus; areas: string[]; covers: string; coversFr: string; unlock: string; unlockFr: string; opensWhen: string | null; opensWhenFr: string | null; }
export const municipal = municipalData as unknown as { sponsor: string; codeAreas: MuniCodeArea[]; cities: MuniCity[]; tasks: MuniTask[]; layers: MuniLayer[] };
export const muniCities = municipal.cities;
export const muniTasks = municipal.tasks;
export const muniLayers = municipal.layers;
export function muniLayer(n: number): MuniLayer | undefined { return muniLayers.find(l => l.n === n); }
// A task in a locked layer that nobody has taken is not open for claims.
export function muniTaskLocked(task: MuniTask): boolean {
  if (task.state !== "untouched") return false;
  const layer = muniLayer(task.layer);
  return !!layer && layer.status !== "open";
}
// Counted progress across every cell that carries a total: done pieces,
// pieces taken or being checked (the unfilled part of a claimed cell),
// inherited cells (counted as cells, they carry no total), and untouched.
export const municipalTotals = (() => {
  let done = 0, claimed = 0, untouched = 0, inheritedCells = 0, counted = 0;
  for (const city of municipal.cities) {
    for (const area of municipal.codeAreas) {
      const cell = city.cells[area.id];
      if (!cell) continue;
      if (cell.state === "inherited") { inheritedCells++; continue; }
      if (cell.total === null || cell.done === null) continue;
      counted += cell.total;
      done += cell.done;
      const rest = cell.total - cell.done;
      if (cell.state === "claimed") claimed += rest;
      else if (cell.state === "untouched") untouched += rest;
    }
  }
  return { done, claimed, untouched, inheritedCells, counted };
})();
