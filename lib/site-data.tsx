"use client";
import review1821 from "../data/review-1821.json";
import { torontoDay, timeZone } from "@/lib/toronto.mjs";
import { score } from "./points";
// Live site data. The federal repo publishes the public progress and
// claim feed (tools/make-site-data.mjs there,
// published to its site-data branch by a GitHub Action on every push,
// pull request, and claim issue). Pages render at once with the values
// baked into data/, then this provider reads the JSON and swaps in the
// live values. If the read fails, the baked values stay. No deploy is
// needed for a number to change.
import { createContext, useContext, useEffect, useState } from "react";
import {
  blocks as bakedBlocks, jurisdictions as bakedJurisdictions, counts as bakedCounts,
  ontarioFound as bakedOntario, submissions as bakedSubmissions, activity as bakedActivity,
  waitingContributors as bakedWaiting, holderUsername, cleanDay, boardEntries as bakedBoard, lastActive as boardLastActive, findings as bakedFindings, type Finding,
  type Jurisdiction, type Submission, type ClaimIssue, agentsLive as bakedAgentsLive, finishedEvents as bakedEvents, learnedJurisdictions as bakedLearned, judgeQueue as bakedQueue, albertaExternalUnresolved as bakedAlbertaExternal,
  challenge as bakedChallenge, type NamedChallenge,
  federalPicture as bakedPicture, type FederalPicture, type BlockStage, type FoundBy, type BlockLiftClaim,
  claimHistory as bakedClaimHistory, judgingHistory as bakedJudgingHistory, type ClaimHistoryEntry, type JudgingHistoryEntry,
} from "@/lib/data";
import type { Block } from "@/lib/claims";
import { MEANING_COVERAGE_URL, parseMeaningCoverage, type MeaningCoverage } from "@/lib/meaning";
import contributorSnapshot from "@/data/contributor-snapshot.json";
import snapshot from "@/data/coverage-snapshot.json";
import { consistentLifts, liftOverlay, validatePair } from "./coverage-pair.mjs";
import progress from "@/data/progress.json";
import bakedChallengesJson from "@/lib/challenges-baked.json";

export const SITE_DATA_URL = process.env.NEXT_PUBLIC_SITE_DATA_URL
  || "https://raw.githubusercontent.com/richardsondx/lean-canadian-law/site-data/site-data.json";

export interface LiveCounts { sections: number; subdivisions: number; refsChecked: number }
export interface WaitingRow { author: string; avatar: string; claimsCount: number; prsCount: number; registryClaimsCount: number; blocks: string[]; reviewed: number }
export interface BlockPerson { github: string; avatar: string; role: "writer" | "holder" | "checker" | "claimant" | null }
// Everyone the record names for one block, built from the same JSON
// every status comes from: the block holder, the authors of merged and
// open pull requests for the block, open claim authors, and recorded
// finished events. One list for the cards, the block page, and every
// other place, so a face can never show on one page and miss on another.
export type ContributorsByBlock = Record<string, BlockPerson[]>;
export interface ContributorPr { updatedAt?: string; number: number; title: string; block: string | null; kind: string; mergedAt?: string; draft?: boolean; stewardReviewed?: boolean; checks?: string; url: string }
export interface Contributor { login: string; avatar: string; landed: { commits?: number; mergedPrs: ContributorPr[]; blocksWritten: string[]; checksRun: string[]; rulesWritten: number }; waiting: { claims: ClaimIssue[]; openPrs: ContributorPr[] } }
export interface ChallengeSponsor { blockId: string; kind: string; sponsor: string; sponsorUrl?: string; tier?: string; namedOn: string; status: string; title: string; act: string; percentComplete: number; blockUrl: string; agentUrl: string }
export interface ChallengeWrite { blockId: string; title: string; act: string; status: string; holder: string | null; rules: number; percentComplete: number; agentUrl: string; blockUrl: string }
export interface ChallengeLift { blockId: string; title: string; act: string; status: string; rules: number; liftingStage: string; rulesWritten: boolean; percentComplete: number; order: number; agentUrl: string; blockUrl: string }
export interface ChallengeCompleted { blockId: string; title: string; act: string; kind: string; finishedOn: string | null; sponsor: string | null; percentComplete: number; blockUrl: string }
export interface ChallengesData { schemaVersion: number; sponsorNamed: ChallengeSponsor[]; current: ChallengeSponsor | null; write: ChallengeWrite[]; lift: ChallengeLift[]; completed: ChallengeCompleted[]; counts: { writeAvailable: number; writeUnclaimed: number; liftReady: number; sponsorNamed: number; completed: number } }
type RulesRegistry = { blocks: Block[]; rulesByBlock: Record<string, number> };

export interface SiteData extends RulesRegistry {
  pendingReview?: {logic: number; meaning: number; pr: number};
  liveRules?: RulesRegistry;
  liveLifts?: FederalPicture;
  regionalGates?: import("./regional-tasks").Evidence["gates"];
  generatedAt: string | null;
  counts: typeof bakedCounts;
  ontarioFound: typeof bakedOntario;
  jurisdictions: Jurisdiction[];
  submissions: typeof bakedSubmissions;
  activity: typeof bakedActivity;
  waiting: WaitingRow[];
  rulesWritten: number | null;
  agentsLive: typeof bakedAgentsLive;
  finishedEvents: typeof bakedEvents;
  learned: typeof bakedLearned;
  albertaExternal: number;
  judgeQueue: typeof bakedQueue;
  meaningCoverage?: MeaningCoverage;
  meaningClaims?: Record<string,{claimant:string;issue:number|null;pr:number|null}>;
  contributorsByBlock: ContributorsByBlock;
  contributors: Contributor[] | null;
  claimsByBlock: Record<string, ClaimIssue>;
  prsByBlock: Record<string, number>;
  findings: Finding[];
  challenge: { note: string; current: NamedChallenge | null; exampleBlockId: string };
  federalPicture: FederalPicture;
  claimHistory: Record<string, ClaimHistoryEntry[]>;
  judgingHistory: Record<string, JudgingHistoryEntry[]>;
  challenges: ChallengesData;
  challengesLive: boolean;
  challengesSnapshotAt: string | null;
}

interface SubsLike { open: { author: string; avatar?: string; block: string | null; title?: string }[]; mergedRecent: { author: string; avatar?: string; block: string | null; title?: string }[]; claims: { author: string; avatar?: string; block: string | null }[] }
export function buildContributors(blocks: Block[], subs: SubsLike, events: { blockId: string; github: string }[]): ContributorsByBlock {
  const out: ContributorsByBlock = {};
  const add = (blockId: string | null, github: string | null, avatar: string | undefined, role: BlockPerson["role"]) => {
    if (!blockId || !github || github.endsWith("[bot]")) return;
    const list = (out[blockId] ??= []);
    const ex = list.find(p => p.github === github);
    if (ex) { if (!ex.role && role) ex.role = role; return; }
    list.push({ github, avatar: avatar || `https://github.com/${github}.png?size=64`, role });
  };
  for (const b of blocks) {
    const hu = holderUsername(b.holder);
    if (hu) add(b.id, hu, undefined, b.status === "done" ? "writer" : b.status === "claimed" || b.status === "in-review" ? "holder" : null);
  }
  for (const pr of subs.mergedRecent) add(pr.block, pr.author, pr.avatar, /^verification/i.test(pr.title ?? "") ? "checker" : null);
  for (const pr of subs.open) add(pr.block, pr.author, pr.avatar, /^verification/i.test(pr.title ?? "") ? "checker" : null);
  for (const cl of subs.claims) add(cl.block, cl.author, cl.avatar, "claimant");
  for (const ev of events) add(ev.blockId, ev.github, undefined, null);
  return out;
}

function bakedWaitingRows(): WaitingRow[] {
  return bakedWaiting.map(w => ({ author: w.author, avatar: w.avatar, claimsCount: w.claims.length, prsCount: w.prs.length, registryClaimsCount: w.registryClaims.length, blocks: w.blocks, reviewed: w.reviewed }));
}
export const bakedSiteData: SiteData = {
  generatedAt: null,
  counts: bakedCounts,
  ontarioFound: bakedOntario,
  blocks: bakedBlocks,
  jurisdictions: bakedJurisdictions,
  submissions: bakedSubmissions,
  activity: bakedActivity,
  waiting: bakedWaitingRows(),
  rulesWritten: null,
  agentsLive: bakedAgentsLive,
  finishedEvents: bakedEvents,
  learned: bakedLearned,
  albertaExternal: bakedAlbertaExternal,
  judgeQueue: bakedQueue,
  rulesByBlock: {},
  contributorsByBlock: buildContributors(bakedBlocks, bakedSubmissions, bakedEvents),
  contributors: null,
  claimsByBlock: Object.fromEntries(bakedSubmissions.claims.filter(c => c.block).map(c => [c.block as string, c])),
  prsByBlock: buildPrsByBlock(bakedSubmissions),
  findings: bakedFindings,
  challenge: bakedChallenge,
  federalPicture: bakedPicture,
  claimHistory: bakedClaimHistory,
  judgingHistory: bakedJudgingHistory,
  challenges: (bakedChallengesJson as { challenges: ChallengesData }).challenges,
  challengesLive: false,
  challengesSnapshotAt: (bakedChallengesJson as { generatedAt: string }).generatedAt,
};

interface LiveBlock { id: string; rules?: number | null; status: string; holder: string | null; claimedOn: string | null; landedOn?: string | null; updated: string | null; verifications?: unknown[]; title?: string; act?: string; claimIssue?: number | null; dependsOn?: string[]; pr?: number | null; prRules?: number | null }
interface LiveJur { slug: string; status: string; repoUrl: string | null; counts: { sections: number | null; subdivisions: number | null; refsChecked?: number; faultsInternal?: number | null; duplicates?: number | null; divergences?: number | null } | null; createdAt: string | null; pushedAt: string | null; reasonEn?: string; reasonFr?: string; claimedBy?: { login: string; avatar: string } | null; people?: { login: string; avatar: string }[]; statusFile?: { claimIssue?: string | null } | null }

function readRulesRegistry(value: unknown): RulesRegistry | undefined {
  if (!Array.isArray(value) || !value.length || !value.every(row =>
    row && typeof row.id === "string" && /^[a-z0-9_-]+$/.test(row.id)
    && typeof row.act === "string" && ["unclaimed", "claimed", "in-review", "done"].includes(row.status)
    && ["title", "holder", "claimedOn", "landedOn", "updated"].every(
      key => row[key] == null || typeof row[key] === "string",
    )
    && (row.claimIssue == null || Number.isSafeInteger(row.claimIssue))
    && (row.rules == null || (Number.isSafeInteger(row.rules) && row.rules >= 0)),
  )) return;
  const rows: LiveBlock[] = value;
  const byId = new Map(rows.map(b => [b.id, b]));
  if (byId.size !== rows.length) return;
  // The live JSON decides every status field. The baked entry only
  // supplies the text the JSON does not carry (scope and notes).
  // Blocks the live list no longer carries are retired (the split
  // parents: cc-foundations, cc-offences-person, cpp-survivor-death,
  // csfa-loans, oas-pension) and leave the list; keeping them
  // resurrected them as ghost tiles and inflated every count.
  const merged = bakedBlocks.filter(b => byId.has(b.id)).map(b => {
    const l = byId.get(b.id);
    return l ? { ...b, title: l.title ?? b.title, act: l.act ?? b.act, claimIssue: l.claimIssue ?? b.claimIssue, status: l.status as Block["status"], holder: l.holder, claimedOn: l.claimedOn ?? b.claimedOn, landedOn: l.landedOn ?? b.landedOn, verifications: Array.isArray(l.verifications) ? l.verifications : b.verifications, updated: l.updated ?? b.updated, dependsOn: Array.isArray(l.dependsOn) ? l.dependsOn : b.dependsOn, pr: typeof l.pr === "number" ? l.pr : null, prRules: typeof l.prRules === "number" ? l.prRules : null } : b;
  });
  // Blocks the baked copy predates join the list on the live
  // fields alone, with empty scope and notes until the next bake.
  // Mapping over the baked list only dropped every newer block:
  // the home page grouped 40 finished blocks while the picture on
  // the same page counted 55 done, and whole Acts read Complete
  // over the lifted few because their unlifted blocks never
  // reached a row.
  const bakedIds = new Set(bakedBlocks.map(b => b.id));
  const extras: Block[] = rows.filter(l => !bakedIds.has(l.id)).map(l => ({
    id: l.id, title: l.title ?? l.id, act: l.act ?? "", scope: "", notes: "",
    status: l.status as Block["status"], holder: l.holder, claimIssue: l.claimIssue ?? null,
    claimedOn: l.claimedOn ?? null, landedOn: l.landedOn ?? null, updated: l.updated ?? "",
    verifications: Array.isArray(l.verifications) ? l.verifications : [],
    dependsOn: Array.isArray(l.dependsOn) ? l.dependsOn : [],
    pr: typeof l.pr === "number" ? l.pr : null, prRules: typeof l.prRules === "number" ? l.prRules : null,
  }));
  const rulesByBlock: Record<string, number> = {};
  for (const row of rows) {
    if (typeof row.rules === "number") rulesByBlock[row.id] = row.rules;
  }
  return { blocks: [...merged, ...extras], rulesByBlock };
}

// The coverage registry can overwrite generatedAt with an older proof timestamp.
function merge(raw: Record<string, unknown>, activityAt: string): SiteData {
  const d: SiteData = { ...bakedSiteData, ...readRulesRegistry(raw.blocks) };
  if (raw.regionalGates && typeof raw.regionalGates === "object")
    d.regionalGates = raw.regionalGates as SiteData["regionalGates"];
  if (typeof raw.generatedAt === "string") d.generatedAt = raw.generatedAt;
  const lc = raw.counts as (LiveCounts & Record<string, number | null>) | undefined;
  if (lc && typeof lc.sections === "number") {
    d.counts = { ...bakedCounts, sections: lc.sections, subdivisions: lc.subdivisions, refsChecked: lc.refsChecked };
    for (const k of ["instruments", "acts", "regs", "liveSections", "repealedSections", "dangling", "defFaultsLocal", "defFaultsFamily", "shards"] as const) {
      if (typeof lc[k] === "number") (d.counts as Record<string, unknown>)[k] = lc[k];
    }
  }
  if (raw.meaningClaims && typeof raw.meaningClaims === "object" && !Array.isArray(raw.meaningClaims)) {
    d.meaningClaims = Object.fromEntries(Object.entries(raw.meaningClaims).filter(([,c]) =>
      c && typeof c.claimant === "string" && (Number.isSafeInteger(c.issue) || Number.isSafeInteger(c.pr))));
  }
  const lf = raw.findings as Finding[] | undefined;
  if (Array.isArray(lf)) {
    // Live findings replace baked ones with the same id; baked records
    // the JSON does not carry yet stay, so nothing ever disappears.
    // Legacy feeds reuse rule prefixes and omit the decision record.
    const byIssue = new Map(bakedFindings.map(f => [f.issueUrl ?? f.id, f]));
    for (const f of lf) {
      const key = f.issueUrl ?? f.id;
      if (f.reason || !byIssue.has(key)) byIssue.set(key, f);
    }
    d.findings = [...byIssue.values()];
  }
  const lq = raw.judgementQueue as typeof bakedQueue | undefined;
  if (Array.isArray(lq)) d.judgeQueue = lq;
  // The challenge record (a sponsor naming a challenge, the example
  // block) rides the same JSON as everything else, from
  // docs/challenge.json in the federal repo, so naming or retiring a
  // challenge never needs a site deploy. Read defensively: a malformed
  // record leaves the baked one in place.
  const lch = raw.challenge as { current?: unknown; exampleBlockId?: unknown } | undefined;
  if (lch && typeof lch === "object" && typeof lch.exampleBlockId === "string" && lch.exampleBlockId) {
    let current: NamedChallenge | null = null;
    const cur = lch.current as { title?: unknown; sponsor?: unknown; blockId?: unknown } | null;
    if (cur && typeof cur === "object" && typeof cur.title === "string" && typeof cur.sponsor === "string"
      && (typeof cur.blockId === "string" || cur.blockId === null)) {
      current = { title: cur.title, sponsor: cur.sponsor, blockId: cur.blockId as string | null };
    }
    d.challenge = { note: bakedChallenge.note, current, exampleBlockId: lch.exampleBlockId };
  }
  // The federal picture (the four layers on the home page) rides the
  // same JSON, generated from results/counts.json, the registry, and
  // the stage overlay in the federal repo, so its counts and per-block
  // stages are never typed by hand. Read defensively: a malformed
  // section leaves the baked picture in place. The generator writes a
  // finding title as one string; the baked file carries both
  // languages, so a string title is wrapped for both.
  const lp = raw.federalPicture as FederalPicture | undefined;
  if (lp && typeof lp === "object" && lp.layers && typeof lp.layers.coverage?.blocksDone === "number" && typeof lp.layers.lifting?.blocksLifted === "number" && lp.blockStages && typeof lp.blockStages === "object") {
    const stages: Record<string, BlockStage> = {};
    for (const [k, v] of Object.entries(lp.blockStages)) {
      if (v === "prose-encoded" || v === "logic-lifted" || v === "bilingual-m3-verified") stages[k] = v;
    }
    const coh = lp.layers.coherence;
    const findings = Array.isArray(coh?.findings) ? coh.findings.map(f => {
      const t = (f as { title: unknown }).title;
      const title = typeof t === "string" ? { en: t, fr: t } : (t as { en: string; fr: string });
      return { title, foundBy: f.foundBy as FoundBy };
    }) : bakedPicture.layers.coherence.findings;
    d.federalPicture = { schemaVersion: 1, layers: { structural: lp.layers.structural, coverage: lp.layers.coverage, lifting: lp.layers.lifting, coherence: { crossRegimeProofs: coh?.crossRegimeProofs ?? 0, bilingualProofs: coh?.bilingualProofs ?? 0, findings } }, blockStages: stages };
    const lcRaw = (lp as { blockLiftClaims?: unknown }).blockLiftClaims;
    if (lcRaw && typeof lcRaw === "object") {
      const clean: Record<string, BlockLiftClaim> = {};
      for (const [k, v] of Object.entries(lcRaw as Record<string, unknown>)) {
        const c = v as { state?: unknown; claimant?: unknown; issue?: unknown; lifter?: unknown; liftPr?: unknown; pr?: unknown; lastProgress?: unknown };
        if (c && typeof c.state === "string") clean[k] = { state: c.state, claimant: typeof c.claimant === "string" ? c.claimant : null, issue: typeof c.issue === "number" ? c.issue : null, lifter: typeof c.lifter === "string" ? c.lifter : null, liftPr: typeof c.liftPr === "number" ? c.liftPr : null, pr: typeof c.pr === "number" ? c.pr : null, lastProgress: typeof c.lastProgress === "string" ? c.lastProgress : null };
      }
      d.federalPicture = { ...d.federalPicture, blockLiftClaims: clean };
    }
  }
  // The claim and judging history rides the same JSON, generated from
  // the claim issues and the registry's verification records. Read
  // defensively, entry by entry: an entry that does not carry the
  // fields its shape needs is dropped, and a malformed section leaves
  // the baked history in place. The merge is per block id: the live
  // list wins where it carries the id, and the baked list stays for
  // ids the live JSON no longer carries (a block retired by a split
  // keeps the history the site last baked for it).
  const cleanHistory = (rawH: unknown, kind: "claim" | "judging") => {
    if (!rawH || typeof rawH !== "object") return null;
    const out: Record<string, (ClaimHistoryEntry | JudgingHistoryEntry)[]> = {};
    for (const [k, v] of Object.entries(rawH as Record<string, unknown>)) {
      if (!Array.isArray(v)) continue;
      const entries: (ClaimHistoryEntry | JudgingHistoryEntry)[] = [];
      for (const e of v) {
        if (!e || typeof e !== "object") continue;
        const r = e as Record<string, unknown>;
        if (kind === "claim") {
          if (typeof r.claimant !== "string" || typeof r.issue !== "number" || typeof r.opened !== "string" || typeof r.state !== "string") continue;
          entries.push({ capReleasedOn: typeof r.capReleasedOn === "string" ? r.capReleasedOn : undefined, claimant: r.claimant, issue: r.issue, opened: r.opened, closed: typeof r.closed === "string" ? r.closed : null, state: r.state as ClaimHistoryEntry["state"], pr: typeof r.pr === "number" ? r.pr : null, reason: typeof r.reason === "string" ? r.reason : null });
        } else {
          if (typeof r.date !== "string" || typeof r.kind !== "string") continue;
          entries.push({ judge: typeof r.judge === "string" ? r.judge : null, pr: typeof r.pr === "number" ? r.pr : null, date: r.date, kind: r.kind as JudgingHistoryEntry["kind"], cleared: r.cleared === true });
        }
      }
      out[k] = entries;
    }
    return out;
  };
  const lClaimH = cleanHistory(raw.claimHistory, "claim");
  if (lClaimH) d.claimHistory = { ...d.claimHistory, ...lClaimH } as Record<string, ClaimHistoryEntry[]>;
  const lJudgeH = cleanHistory(raw.judgingHistory, "judging");
  if (lJudgeH) d.judgingHistory = { ...d.judgingHistory, ...lJudgeH } as Record<string, JudgingHistoryEntry[]>;
  const ll = raw.learned as (typeof bakedLearned[number] & { externalUnresolved?: number | null })[] | undefined;
  if (Array.isArray(ll) && ll.length) {
    d.learned = bakedLearned.map(b => {
      const l = ll.find(x => x.slug === b.slug);
      return l ? { ...b, sections: l.sections ?? b.sections, subdivisions: l.subdivisions ?? b.subdivisions, refsChecked: l.refsChecked ?? b.refsChecked, instruments: l.instruments ?? b.instruments, faults: l.faults?.length ? l.faults : b.faults } : b;
    });
    const alb = ll.find(x => x.slug === "alberta");
    if (alb && typeof alb.externalUnresolved === "number") d.albertaExternal = alb.externalUnresolved;
  }
  const lj = raw.jurisdictions as LiveJur[] | undefined;
  if (Array.isArray(lj) && lj.length) {
    const bySlug = new Map(lj.map(j => [j.slug, j]));
    d.jurisdictions = bakedJurisdictions.map(j => {
      const l = bySlug.get(j.slug);
      if (!l) return j;
      return { ...j, status: l.status, repoUrl: l.repoUrl, counts: l.counts ? { sections: l.counts.sections, subdivisions: l.counts.subdivisions, instruments: j.counts?.instruments ?? null } : j.counts, createdAt: l.createdAt, pushedAt: l.pushedAt, reasonEn: l.reasonEn ?? j.reasonEn, reasonFr: l.reasonFr ?? j.reasonFr, note: l.reasonEn ?? j.note, claimedBy: l.claimedBy ?? null, people: l.people ?? [], statusFile: l.statusFile ?? j.statusFile ?? null };
    });
    const ont = bySlug.get("ontario");
    if (ont?.counts && typeof ont.counts.sections === "number") {
      d.ontarioFound = { sections: ont.counts.sections, subdivisions: ont.counts.subdivisions ?? bakedOntario.subdivisions, refsChecked: ont.counts.refsChecked ?? bakedOntario.refsChecked, internal: ont.counts.faultsInternal ?? bakedOntario.internal, duplicates: ont.counts.duplicates ?? bakedOntario.duplicates, divergences: ont.counts.divergences ?? bakedOntario.divergences };
    }
  }
  const ls = raw.submissions as typeof bakedSubmissions | undefined;
  if (ls && ls.counts && Array.isArray(ls.open)) d.submissions = { ...ls, generatedAt: (raw.generatedAt as string) || bakedSubmissions.generatedAt, repo: bakedSubmissions.repo };
  const la = raw.activity as { total: number; days: { date: string; commits: number }[] } | undefined;
  if (la && Array.isArray(la.days) && la.days.length) {
    d.activity = { ...bakedActivity, total: la.total, days: la.days, from: la.days[0].date, to: la.days[la.days.length - 1].date, generatedOn: torontoDay(activityAt) || la.days[la.days.length - 1].date };
  }
  const bs = raw.blocksSummary as { rulesWritten?: number } | undefined;
  if (bs && typeof bs.rulesWritten === "number") d.rulesWritten = bs.rulesWritten;
  const lag = raw.agentsLive as typeof bakedAgentsLive | undefined;
  if (lag && Array.isArray(lag.entries)) d.agentsLive = lag;
  const lev = raw.finishedEvents as typeof bakedEvents | undefined;
  if (Array.isArray(lev)) d.finishedEvents = lev.map(e => ({ ...e, date: cleanDay(e.date) }));
  const lct = raw.contributors as Contributor[] | undefined;
  if (Array.isArray(lct)) d.contributors = lct;
  const lw = raw.waitingContributors as { author: string; avatar: string; claims: number[]; registryClaims: string[]; prs: number[]; blocks: string[]; reviewed: number }[] | undefined;
  if (Array.isArray(lw)) {
    d.waiting = lw.map(w => ({ author: w.author, avatar: w.avatar, claimsCount: (w.claims || []).length, prsCount: (w.prs || []).length, registryClaimsCount: (w.registryClaims || []).length, blocks: w.blocks || [], reviewed: w.reviewed || 0 }));
  }
  const lchAll = raw.challenges as ChallengesData | undefined;
  if (lchAll && Array.isArray(lchAll.write) && Array.isArray(lchAll.lift) && Array.isArray(lchAll.completed)) { d.challenges = lchAll; d.challengesLive = true; }
  d.contributorsByBlock = buildContributors(d.blocks, d.submissions, d.finishedEvents);
  d.claimsByBlock = Object.fromEntries(d.submissions.claims.filter(c => c.block).map(c => [c.block as string, c]));
  d.prsByBlock = buildPrsByBlock(d.submissions);
  // Show the explicit inventory of this multi-block PR while it remains open.
  const review = ls?.open?.find(p => p.number === 1821 && p.author === "richardsondx");
  if (review) {
    const picture = d.federalPicture;
    const claims = { ...picture.blockLiftClaims };
    const meaning = { ...d.meaningClaims };
    const pending = { claimant: review.author, issue: null, pr: review.number };
    const held = new Set(review1821.logic.filter(id => picture.blockStages[id] === "prose-encoded"));
    for (const id of held) {
      if (claims[id]?.state !== "claimed") claims[id] = { ...pending, state: "claimed" };
    }
    for (const id of review1821.meaning) meaning[id] ??= pending;
    d.meaningClaims = meaning;
    const blocksLiftClaimed = Object.keys(claims).filter(id =>
      claims[id].state === "claimed" && picture.blockStages[id] === "prose-encoded").length;
    d.federalPicture = { ...picture, blockLiftClaims: claims, layers: {
      ...picture.layers, lifting: { ...picture.layers.lifting, blocksLiftClaimed },
    } };
    const lift = d.challenges.lift.filter(task => !held.has(task.blockId));
    d.challenges = { ...d.challenges, lift, counts: { ...d.challenges.counts, liftReady: lift.length } };
    d.pendingReview = { logic: held.size, meaning: review1821.meaning.length, pr: review.number };
  }
  return d;
}

// The pull request a taken tile should point at. The claim record
// rarely carries its PR (the generator fills claim.pr only on a
// narrow match), while the submissions list knows which open PR
// belongs to which block, and which claim a PR cites. A PR that
// cites the block's open claim wins, then a ready PR over a draft,
// then the newest. A PR with no block tag is still attributed when
// it cites a block's claim.
export function buildPrsByBlock(subs: { open?: unknown[]; claims?: unknown[] }): Record<string, number> {
  const claimNoByBlock = new Map<string, number>();
  const blockByClaimNo = new Map<number, string>();
  for (const c of (subs.claims ?? []) as { block?: string | null; number?: number }[]) {
    if (c.block && typeof c.number === "number") { claimNoByBlock.set(c.block, c.number); blockByClaimNo.set(c.number, c.block); }
  }
  const best = new Map<string, { n: number; score: number }>();
  for (const p of (subs.open ?? []) as { block?: string | null; number?: number; kind?: string; title?: string; draft?: boolean; claimIssue?: number | null }[]) {
    if (typeof p.number !== "number" || p.kind === "verification" || /^Lift[: ]/i.test(p.title ?? "")) continue;
    const bid = (p.claimIssue != null ? blockByClaimNo.get(p.claimIssue) : undefined) ?? p.block;
    if (!bid || (claimNoByBlock.has(bid) && claimNoByBlock.get(bid) !== p.claimIssue)) continue;
    let score = p.number;
    if (!p.draft) score += 100000;
    if (p.claimIssue != null && claimNoByBlock.get(bid) === p.claimIssue) score += 1000000;
    const cur = best.get(bid);
    if (!cur || score > cur.score) best.set(bid, { n: p.number, score });
  }
  return Object.fromEntries([...best].map(([k, v]) => [k, v.n]));
}

// The status a block shows. A block the registry still calls
// unclaimed is not shown as unclaimed when a claim issue is open on
// it: it is taken, and reads "claim-waiting" until the registry
// catches up. Every status pill on the site goes through this.
// A block's stage in the federal picture that is actually in use
// (the live section when the JSON carries it, the baked copy until
// then). A block with no overlay entry is prose-encoded.
export function liftClaimFor(picture: FederalPicture, id: string): { claimant: string; issue: number | null; pr: number | null } | null {
  const c = picture.blockLiftClaims?.[id];
  return c && c.state === "claimed" && typeof c.claimant === "string" ? { claimant: c.claimant, issue: c.issue, pr: typeof c.pr === "number" ? c.pr : null } : null;
}
// The full lift record for a block: who holds its lift claim while it
// is claimed, and who lifted it once the lift has landed.
export function liftRecordFor(picture: FederalPicture, id: string): BlockLiftClaim | null {
  return picture.blockLiftClaims?.[id] ?? null;
}
export function pictureStage(picture: FederalPicture, id: string): BlockStage {
  return picture.blockStages[id] ?? "prose-encoded";
}

export function displayStatus(b: Block, claimsByBlock: Record<string, ClaimIssue>): string {
  if (b.status === "unclaimed" && claimsByBlock[b.id]) return claimsByBlock[b.id].pr || claimsByBlock[b.id].branch ? "claimed" : "claim-waiting";
  return b.status;
}

export interface RankedPerson { github: string; avatar: string; checked: number; judge: number; written: number; rules: number; points: number; last: string | null; landed: boolean }
// Both tables and contributor profiles score the same completed work.
export function rankedPersons(d: SiteData): RankedPerson[] {
  const byName = new Map<string, RankedPerson>();
  const get = (github: string, avatar?: string) => {
    if (!byName.has(github)) byName.set(github, { github, avatar: avatar || `https://github.com/${github}.png?size=64`, checked: 0, judge: 0, written: 0, rules: 0, points: 0, last: null, landed: false });
    const p = byName.get(github)!;
    if (avatar) p.avatar = avatar;
    return p;
  };
  const bump = (p: RankedPerson, dt: string | null | undefined) => { if (dt && (!p.last || dt > p.last)) p.last = dt; };
  // Only pre-PR checks survive from the old board. Its credits also
  // contain claims, which cannot establish authorship.
  for (const e of bakedBoard) {
    if (!e.verifiedBlocks && !e.judgeRuns) continue;
    const p = get(e.github);
    p.checked = e.verifiedBlocks;
    p.judge = e.judgeRuns;
    bump(p, boardLastActive(e));
  }
  for (const c of d.contributors ?? []) {
    if (c.login.endsWith("[bot]")) continue;
    const p = get(c.login, c.avatar);
    p.written = new Set(c.landed.blocksWritten).size;
    p.checked += c.landed.checksRun.length;
    p.rules = c.landed.rulesWritten;
    for (const pr of c.landed.mergedPrs) bump(p, pr.mergedAt);
    for (const cl of c.waiting.claims) bump(p, cl.createdAt);
    for (const pr of c.waiting.openPrs) bump(p, torontoDay(pr.updatedAt));
  }
  for (const pr of d.submissions.open) { const p = byName.get(pr.author); if (p) bump(p, torontoDay(pr.updatedAt)); }

  for (const ev of d.finishedEvents) { if (!ev.github.endsWith("[bot]")) bump(get(ev.github), ev.date); }
  for (const p of byName.values()) {
    p.points = score(p.written, p.checked + p.judge, p.rules);
    p.landed = p.points > 0;
  }
  return [...byName.values()].sort((a, b) => b.points - a.points || (b.checked + b.judge) - (a.checked + a.judge) || b.rules - a.rules || a.github.localeCompare(b.github));
}

const initial = merge({ ...progress, ...contributorSnapshot, ...snapshot.registry }, progress.generatedAt);
const Ctx = createContext<SiteData>(initial);
export function SiteDataProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<SiteData>(initial);
  const [generation, refresh] = useState(0);
  const reload = () => refresh(n => n + 1);
  useEffect(() => {
    const resume = () => { if (!document.hidden) reload(); };
    window.addEventListener("offline", reload);
    window.addEventListener("online", reload);
    document.addEventListener("visibilitychange", resume);
    return () => {
      window.removeEventListener("offline", reload);
      window.removeEventListener("online", reload);
      document.removeEventListener("visibilitychange", resume);
    };
  }, []);
  useEffect(() => {
    setData(initial);
    if (!navigator.onLine) return;
    let live = true;
    const maxAge = 24 * 60 * 60 * 1000;
    const interval = 15 * 60 * 1000;
    let retry = setTimeout(reload, interval);
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);
    const options = { cache: "no-store", signal: controller.signal } as const;
    const feed = fetch(SITE_DATA_URL, options)
      .then(r => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then(j => {
        const published = Date.parse(j?.generatedAt);
        const age = Date.now() - published;
        if (!live || !Number.isFinite(age) || age >= maxAge || age < -5 * 60 * 1000
          || published < Date.parse(snapshot.registry.generatedAt)) return;
        const liveRules = readRulesRegistry(j.blocks);
        if (!liveRules || liveRules.blocks.length !== j.blocksSummary?.total) return;
        // A cached feed from before the export must not erase historical checks.
        const fresh = j.generatedAt >= contributorSnapshot.snapshotAt && Array.isArray(j.contributors) && j.contributors.length > 0;
        // Older feeds have PRs but no commit totals during the rollout.
        if (fresh && j.contributors.every((c: Contributor) => c.landed.commits == null)) {
          const totals = new Map(contributorSnapshot.contributors.map(c => [c.login, c.landed.commits]));
          for (const c of j.contributors) c.landed.commits = totals.get(c.login);
          for (const c of contributorSnapshot.contributors) {
            if (c.landed.commits && !j.contributors.some((entry: Contributor) => entry.login === c.login))
              j.contributors.push({ ...c, waiting: { claims: [], openPrs: [] } });
          }
        }
        // Rules and claim activity can advance before the proof report catches up.
        const raw = fresh ? j : { ...j, ...contributorSnapshot };
        setData({ ...merge({ ...raw, ...snapshot.registry,
          federalPicture: liftOverlay(snapshot.registry, j),
        }, j.generatedAt), liveRules, liveLifts: consistentLifts(j) ? merge(raw, j.generatedAt).federalPicture : undefined });
        return { raw, j, liveRules };
      });
    const report = fetch(MEANING_COVERAGE_URL, options)
      .then(r => r.ok ? r.json() : undefined);
    Promise.all([feed, report]).then(async ([result, value]) => {
      if (!result || !value) return;
      validatePair(result.j, value);
      // A frozen claim feed cannot establish that a task is still available.
      const age = Date.now() - Date.parse(result.j.generatedAt);
      if (age >= maxAge || age < -5 * 60 * 1000) return;
      let { sha, date } = snapshot;
      // Reuse the pinned source when every proof count still agrees. Resolve a
      // changed report to an immutable revision before offering new work.
      const matches = (rows: typeof snapshot.coverage) => {
        const byId = new Map(rows.map(row => [row.block, row]));
        return byId.size === value.blocks.length && value.blocks.every((row: typeof rows[number]) =>
          byId.get(row.block)?.verified === row.verified && byId.get(row.block)?.encoded === row.encoded);
      };
      if (!matches(snapshot.coverage)) {
        const head = await fetch("https://api.github.com/repos/richardsondx/lean-canadian-law/commits/main", options);
        if (!head.ok) return;
        const latest = await head.json();
        if (!/^[a-f0-9]{40}$/.test(latest.sha) || !(Date.parse(latest.commit.committer.date) > Date.parse(date))) return;
        const pinned = await fetch(MEANING_COVERAGE_URL.replace("/main/", "/" + latest.sha + "/"), options);
        if (!pinned.ok || !matches((await pinned.json()).blocks)) return;
        sha = latest.sha;
        date = latest.commit.committer.date;
      }
      const coverage = parseMeaningCoverage(value, sha, date);
      const remaining = maxAge - (Date.now() - Date.parse(result.j.generatedAt));
      if (live && coverage && remaining > 0) {
        clearTimeout(retry);
        retry = setTimeout(reload, Math.min(remaining, interval));
        setData({ ...merge(result.raw, result.j.generatedAt), liveRules: result.liveRules, meaningCoverage: coverage });
      }
    }).catch(() => { /* Retain the labelled, internally consistent snapshot. */ })
      .finally(() => clearTimeout(timeout));
    return () => { live = false; clearTimeout(retry); clearTimeout(timeout); controller.abort(); };
  }, [generation]);
  return <Ctx.Provider value={data}>{children}</Ctx.Provider>;
}
export function useSiteData(): SiteData { return useContext(Ctx); }
export function liveRulesBlock(live: SiteData, id: string, routeBlock?: Block): Block | undefined {
  const current = live.liveRules?.blocks.find(block => block.id === id);
  return current && routeBlock
    ? { ...current, scope: routeBlock.scope, notes: routeBlock.notes }
    : current;
}
export function updatedLabel(generatedAt: string | null, lang: string): string | null {
  if (!generatedAt) return null;
  const t = new Date(generatedAt).getTime();
  if (!Number.isFinite(t)) return null;
  const when = new Date(t).toLocaleString(lang === "fr" ? "fr-CA" : "en-US", { timeZone, timeZoneName: "short", month: "long", day: "numeric", hour: "numeric", minute: "2-digit" });
  return lang === "fr" ? `Mis à jour ${when}, depuis GitHub.` : `Updated ${when}, from GitHub.`;
}
