"use client";
import Link from "next/link";
import { useLanguage } from "@/components/LanguageProvider";
import { dict } from "@/lib/i18n";
import { useSiteData, type Contributor } from "@/lib/site-data";
import { boardEntries } from "@/lib/data";
import BoardTable from "@/components/BoardTable";

// The Contributors page. The ranking is the page: the top 10 by
// points, with no claim table and no all-contributors table under it.
// All of it comes from the live site-data JSON (merged PRs, open PRs,
// claim issues), with the recorded board merged in for work that
// predates the PR record. Baked derivations are the fallback when the
// JSON cannot be fetched.
export default function ContributorsView() {
  const { lang } = useLanguage();
  const fr = lang === "fr";
  const t = dict[lang].contributors;
  const live = useSiteData();

  const boardByGithub = new Map(boardEntries.map(e => [e.github, e]));

  let people: Contributor[];
  if (live.contributors) {
    people = live.contributors.map(c => ({ ...c }));
  } else {
    // Fallback from the baked and derived data already on the site.
    const map = new Map<string, Contributor>();
    const get = (login: string, avatar: string) => {
      if (!map.has(login)) map.set(login, { login, avatar, landed: { mergedPrs: [], blocksWritten: [], checksRun: [], rulesWritten: 0 }, waiting: { claims: [], openPrs: [] } });
      return map.get(login)!;
    };
    for (const p of live.submissions.mergedRecent) { const c = get(p.author, p.avatar); c.landed.mergedPrs.push({ number: p.number, title: p.title, block: p.block, kind: p.kind, mergedAt: p.mergedAt ?? undefined, url: p.url }); if (p.kind === "rules" && p.block) c.landed.blocksWritten.push(p.block); if (p.kind === "verification" && p.block) c.landed.checksRun.push(p.block); }
    for (const cl of live.submissions.claims) { const c = get(cl.author, cl.avatar ?? `https://github.com/${cl.author}.png`); c.waiting.claims.push(cl); }
    for (const p of live.submissions.open) { const c = get(p.author, p.avatar); c.waiting.openPrs.push({ number: p.number, title: p.title, block: p.block, kind: p.kind, draft: p.draft, stewardReviewed: p.stewardReviewed, checks: p.checks, url: p.url }); }
    people = [...map.values()];
  }
  // The maintainer's recorded work predates the PR record; add him from
  // the board when the JSON does not carry him.
  for (const e of boardEntries) {
    if (!people.some(c => c.login === e.github)) {
      people.push({ login: e.github, avatar: `https://github.com/${e.github}.png`, landed: { mergedPrs: [], blocksWritten: [], checksRun: [], rulesWritten: e.rulesEncoded }, waiting: { claims: [], openPrs: [] } });
    }
  }

  // Waiting lists show only work that can be reviewed now. A draft
  // pull request is still being prepared by its author and cannot be
  // merged, so drafts are left out of the waiting lists here; the
  // submissions page keeps the full record, drafts included.
  people = people.map(c => ({ ...c, waiting: { ...c.waiting, openPrs: c.waiting.openPrs.filter(p => !p.draft) } }));

  const landedScore = (c: Contributor) => {
    const b = boardByGithub.get(c.login);
    return { checks: c.landed.checksRun.length + (b?.verifiedBlocks ?? 0) + (b?.judgeRuns ?? 0), written: c.landed.blocksWritten.length, rules: Math.max(c.landed.rulesWritten, b?.rulesEncoded ?? 0) };
  };
  const hasLanded = (c: Contributor) => { const s = landedScore(c); return c.landed.mergedPrs.length > 0 || s.checks > 0 || s.rules > 0; };
  const ranked = people.filter(hasLanded).sort((a, b) => { const x = landedScore(a), y = landedScore(b); return y.checks - x.checks || y.written - x.written || y.rules - x.rules || a.login.localeCompare(b.login); });
  const waitingOnly = people.filter(c => !hasLanded(c));

  const prState = (p: Contributor["waiting"]["openPrs"][number]) => {
    const parts: string[] = [];
    if (p.draft) parts.push(t.prStateDraft);
    if (p.checks) parts.push(`${t.prStateChecks}: ${p.checks === "green" ? (fr ? "vertes" : "green") : p.checks}`);
    parts.push(p.stewardReviewed ? t.prStateReviewed : t.prStateWaiting);
    return parts.join(" · ");
  };

  return (
    <div className="wrap">
      <section className="block">
        <p className="kicker">{t.eyebrow}</p>
        <h1>{t.h1}</h1>
        <p className="lead">{t.lead}</p>
      </section>
      <section className="block">
        <h2>{t.boardH2}</h2>
        <p className="sub">{t.boardLead}</p>
        <BoardTable limit={10} showHolding={false} />
      </section>
    </div>
  );
}
