"use client";
import Link from "next/link";
import { useLanguage } from "@/components/LanguageProvider";
import { dict } from "@/lib/i18n";
import { useSiteData, rankedPersons } from "@/lib/site-data";
import BoardTable from "@/components/BoardTable";

// The Contributors page. The leaderboard is the top 10 by points,
// with no claim table under it. Below it, the all-contributors list
// names every contributor, ranked or waiting, with the same counts.
// All of it comes from the live site-data JSON (merged PRs, open PRs,
// claim issues), with the recorded board merged in for work that
// predates the PR record. Baked derivations are the fallback when the
// JSON cannot be fetched.
export default function ContributorsView() {
  const { lang } = useLanguage();
  const t = dict[lang].contributors;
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
      <section className="block">
        <h2>{t.everyoneH2}</h2>
        <p className="sub">{t.everyoneLead}</p>
        <AllContributorsTable lang={lang} />
      </section>
    </div>
  );
}

// Every contributor, ranked or waiting, in one list. The counts come
// from the same rankedPersons computation as the leaderboard, so the
// two tables can never disagree. People with only work in flight show
// 0 points here; the leaderboard above ranks landed work only.
function AllContributorsTable({ lang }: { lang: "en" | "fr" }) {
  const t = dict[lang].contributors;
  const live = useSiteData();
  const all = rankedPersons(live);
  const waitingByLogin = new Map<string, { claims: number; prs: number }>();
  if (live.contributors) {
    for (const c of live.contributors) waitingByLogin.set(c.login, { claims: c.waiting.claims.length, prs: c.waiting.openPrs.length });
  } else {
    for (const w of live.waiting) waitingByLogin.set(w.author, { claims: w.claimsCount + w.registryClaimsCount, prs: w.prsCount });
  }
  return (
    <table>
      <thead><tr><th>{t.colContributor}</th><th>{t.colBlocks}</th><th>{t.colChecks}</th><th>{t.colRules}</th><th>{t.colPoints}</th><th>{t.colClaims}</th><th>{t.colPrs}</th></tr></thead>
      <tbody>
        {all.map(p => (
          <tr key={p.github}>
            <td data-label={t.colContributor}>
              <span className="contributor-cell">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img className="avatar" src={p.avatar} alt={`@${p.github}`} width={34} height={34} loading="lazy" />
                <Link href={`/a/${p.github}`}>@{p.github}</Link>
              </span>
            </td>
            <td data-label={t.colBlocks}>{p.written}</td>
            <td data-label={t.colChecks}>{p.checked + p.judge}</td>
            <td data-label={t.colRules}>{p.rules}</td>
            <td data-label={t.colPoints}><strong>{p.points}</strong></td>
            <td data-label={t.colClaims}>{waitingByLogin.get(p.github)?.claims ?? 0}</td>
            <td data-label={t.colPrs}>{waitingByLogin.get(p.github)?.prs ?? 0}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
