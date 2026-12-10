"use client";
// Live site data. The federal repo publishes one JSON file with every
// number and status this site shows (tools/make-site-data.mjs there,
// published to its site-data branch by a GitHub Action on every push,
// pull request, and claim issue). Pages render at once with the values
// baked into data/, then this provider reads the JSON and swaps in the
// live values. If the read fails, the baked values stay. No deploy is
// needed for a number to change.
import { createContext, useContext, useEffect, useState } from "react";
import {
  blocks as bakedBlocks, jurisdictions as bakedJurisdictions, counts as bakedCounts,
  ontarioFound as bakedOntario, submissions as bakedSubmissions, activity as bakedActivity,
  waitingContributors as bakedWaiting,
  type Jurisdiction, type Submission, type ClaimIssue, agentsLive as bakedAgentsLive, finishedEvents as bakedEvents, learnedJurisdictions as bakedLearned, judgeQueue as bakedQueue, albertaExternalUnresolved as bakedAlbertaExternal,
} from "@/lib/data";
import type { Block } from "@/lib/claims";

export const SITE_DATA_URL = process.env.NEXT_PUBLIC_SITE_DATA_URL
  || "https://raw.githubusercontent.com/richardsondx/lean-canadian-law/site-data/site-data.json";

export interface LiveCounts { sections: number; subdivisions: number; refsChecked: number }
export interface WaitingRow { author: string; avatar: string; claimsCount: number; prsCount: number; registryClaimsCount: number; blocks: string[]; reviewed: number }
export interface SiteData {
  generatedAt: string | null;
  counts: typeof bakedCounts;
  ontarioFound: typeof bakedOntario;
  blocks: Block[];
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
  rulesByBlock: Record<string, number>;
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
};

interface LiveBlock { id: string; status: string; holder: string | null; claimedOn: string | null; landedOn?: string | null; updated: string | null; verifications?: unknown[] }
interface LiveJur { slug: string; status: string; repoUrl: string | null; counts: { sections: number | null; subdivisions: number | null; refsChecked?: number; faultsInternal?: number | null; duplicates?: number | null; divergences?: number | null } | null; createdAt: string | null; pushedAt: string | null; reasonEn?: string; reasonFr?: string }

function merge(raw: Record<string, unknown>): SiteData {
  const d: SiteData = { ...bakedSiteData };
  if (typeof raw.generatedAt === "string") d.generatedAt = raw.generatedAt;
  const lc = raw.counts as (LiveCounts & Record<string, number | null>) | undefined;
  if (lc && typeof lc.sections === "number") {
    d.counts = { ...bakedCounts, sections: lc.sections, subdivisions: lc.subdivisions, refsChecked: lc.refsChecked };
    for (const k of ["instruments", "acts", "regs", "liveSections", "repealedSections", "dangling", "defFaultsLocal", "defFaultsFamily", "shards"] as const) {
      if (typeof lc[k] === "number") (d.counts as Record<string, unknown>)[k] = lc[k];
    }
  }
  const lbx = raw.blocks as (LiveBlock & { rules?: number | null })[] | undefined;
  if (Array.isArray(lbx)) for (const b of lbx) if (typeof b.rules === "number") d.rulesByBlock[b.id] = b.rules;
  const lq = raw.judgementQueue as typeof bakedQueue | undefined;
  if (Array.isArray(lq)) d.judgeQueue = lq;
  const ll = raw.learned as (typeof bakedLearned[number] & { externalUnresolved?: number | null })[] | undefined;
  if (Array.isArray(ll) && ll.length) {
    d.learned = bakedLearned.map(b => {
      const l = ll.find(x => x.slug === b.slug);
      return l ? { ...b, sections: l.sections ?? b.sections, subdivisions: l.subdivisions ?? b.subdivisions, refsChecked: l.refsChecked ?? b.refsChecked, instruments: l.instruments ?? b.instruments, faults: l.faults?.length ? l.faults : b.faults } : b;
    });
    const alb = ll.find(x => x.slug === "alberta");
    if (alb && typeof alb.externalUnresolved === "number") d.albertaExternal = alb.externalUnresolved;
  }
  const lb = raw.blocks as LiveBlock[] | undefined;
  if (Array.isArray(lb) && lb.length) {
    const byId = new Map(lb.map(b => [b.id, b]));
    d.blocks = bakedBlocks.map(b => {
      const l = byId.get(b.id);
      return l ? { ...b, status: l.status as Block["status"], holder: l.holder, claimedOn: l.claimedOn ?? b.claimedOn, landedOn: l.landedOn ?? b.landedOn, verifications: Array.isArray(l.verifications) ? l.verifications : b.verifications, updated: l.updated ?? b.updated } : b;
    });
  }
  const lj = raw.jurisdictions as LiveJur[] | undefined;
  if (Array.isArray(lj) && lj.length) {
    const bySlug = new Map(lj.map(j => [j.slug, j]));
    d.jurisdictions = bakedJurisdictions.map(j => {
      const l = bySlug.get(j.slug);
      if (!l) return j;
      return { ...j, status: l.status, repoUrl: l.repoUrl, counts: l.counts ? { sections: l.counts.sections, subdivisions: l.counts.subdivisions, instruments: j.counts?.instruments ?? null } : j.counts, createdAt: l.createdAt, pushedAt: l.pushedAt, reasonEn: l.reasonEn ?? j.reasonEn, reasonFr: l.reasonFr ?? j.reasonFr, note: l.reasonEn ?? j.note };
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
    d.activity = { ...bakedActivity, total: la.total, days: la.days, from: la.days[0].date, to: la.days[la.days.length - 1].date, generatedOn: (d.generatedAt || "").slice(0, 10) || bakedActivity.generatedOn };
  }
  const bs = raw.blocksSummary as { rulesWritten?: number } | undefined;
  if (bs && typeof bs.rulesWritten === "number") d.rulesWritten = bs.rulesWritten;
  const lag = raw.agentsLive as typeof bakedAgentsLive | undefined;
  if (lag && Array.isArray(lag.entries)) d.agentsLive = lag;
  const lev = raw.finishedEvents as typeof bakedEvents | undefined;
  if (Array.isArray(lev)) d.finishedEvents = lev;
  const lw = raw.waitingContributors as { author: string; avatar: string; claims: number[]; registryClaims: string[]; prs: number[]; blocks: string[]; reviewed: number }[] | undefined;
  if (Array.isArray(lw)) {
    d.waiting = lw.map(w => ({ author: w.author, avatar: w.avatar, claimsCount: (w.claims || []).length, prsCount: (w.prs || []).length, registryClaimsCount: (w.registryClaims || []).length, blocks: w.blocks || [], reviewed: w.reviewed || 0 }));
  }
  return d;
}

const Ctx = createContext<SiteData>(bakedSiteData);
export function SiteDataProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<SiteData>(bakedSiteData);
  useEffect(() => {
    let live = true;
    fetch(SITE_DATA_URL, { cache: "no-store" })
      .then(r => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then(j => { if (live && j && typeof j === "object") setData(merge(j as Record<string, unknown>)); })
      .catch(() => { /* baked values stay */ });
    return () => { live = false; };
  }, []);
  return <Ctx.Provider value={data}>{children}</Ctx.Provider>;
}
export function useSiteData(): SiteData { return useContext(Ctx); }
export function updatedLabel(generatedAt: string | null, lang: string): string | null {
  if (!generatedAt) return null;
  const when = new Date(generatedAt).toLocaleString(lang === "fr" ? "fr-CA" : "en-US", { month: "long", day: "numeric", hour: "numeric", minute: "2-digit" });
  return lang === "fr" ? `Mis à jour ${when}, depuis GitHub.` : `Updated ${when}, from GitHub.`;
}
