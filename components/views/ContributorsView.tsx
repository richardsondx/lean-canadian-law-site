"use client";
import {LocalBoard} from "../Workshop";
import PointsGuide from "@/components/PointsGuide";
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
        <PointsGuide lang={lang} />
        <BoardTable limit={10} showHolding={false} />
      </section>
      <LocalBoard/>
      <section className="block">
        <h2>{t.everyoneH2}</h2>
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
  const people = new Map(live.contributors?.map(c => [c.login, c]));
  const repo = "https://github.com/richardsondx/lean-canadian-law";
  const fr = lang === "fr";
  const labels = fr ? ["Commits", "PR intégrées", "En cours"] : ["Commits", "Merged PRs", "In progress"];
  return (
    <>
    <p className="sub">{fr
      ? "Les commits sur main incluent les envois directs et les modifications intégrées par demande de fusion (PR), sauf les commits de fusion. Les PR sont attribuées à leur auteur. La colonne « En cours » compte les PR ouvertes et les réservations sans PR associée. Ces trois colonnes ne changent pas les points."
      : "Commits include direct pushes and work merged into main, excluding merge commits. Merged PRs credit whoever opened the pull request. In progress counts open PRs and claims without a matching PR. These three columns don’t affect points."}</p>
    <div style={{ overflowX: "auto" }}>
    <table className="all-contributors">
      <thead><tr><th>{t.colContributor}</th><th>{t.colBlocks}</th><th>{t.colChecks}</th><th>{t.colRules}</th>{labels.map(label => <th key={label}>{label}</th>)}<th>{t.colPoints}</th></tr></thead>
      <tbody>
        {all.map(p => {
          const c = people.get(p.github);
          const commits = c?.landed.commits;
          const merged = c?.landed.mergedPrs ?? [];
          const open = c?.waiting.openPrs ?? [];
          const claims = (c?.waiting.claims ?? []).filter(cl =>
            !open.some(pr => pr.number === cl.pr || (pr.block && pr.block === cl.block)));
          const pending = [...open, ...claims];
          return (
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
            <td data-label={labels[0]}>{commits ? <a href={`${repo}/commits/main/?author=${p.github}`}>{commits}</a> : commits ?? "—"}</td>
            <td data-label={labels[1]}>{merged.length ? <a href={merged.length === 1 ? merged[0].url : `${repo}/pulls?q=is%3Apr+is%3Amerged+author%3A${p.github}`}>{merged.length}</a> : 0}</td>
            <td data-label={labels[2]}>{pending.length === 1 && pending[0].number ? <a href={pending[0].url}>1</a> : pending.length > 1 ? (
              <details>
                <summary style={{ cursor: "pointer" }}>{pending.length}</summary>
                {pending.map(item => <div key={item.number ?? item.block ?? item.url}>
                  <a href={item.url}>{item.number ? "#" + item.number : item.block}</a>
                </div>)}
              </details>
            ) : pending.length}</td>
            <td data-label={t.colPoints}><strong>{p.points}</strong></td>
          </tr>
          );
        })}
      </tbody>
    </table>
    </div>
    </>
  );
}
