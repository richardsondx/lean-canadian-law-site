"use client";
import { RankTabs, useRankScope } from "../RankTabs";
import { useEvidence } from "../Evidence";
import { tree } from "@/lib/regional-tasks";
import { rankings, type Rank } from "../RegionalRanks";
import PointsGuide from "@/components/PointsGuide";
import Link from "next/link";
import { useLanguage } from "@/components/LanguageProvider";
import { dict } from "@/lib/i18n";
import { useSiteData, rankedPersons } from "@/lib/site-data";
import BoardTable from "@/components/BoardTable";

export default function ContributorsView() {
  const { lang } = useLanguage();
  const t = dict[lang].contributors;
  const fr = lang === "fr";
  const { scope, select } = useRankScope(true);
  const province = useEvidence(),
    city = useEvidence(tree);
  const live = useSiteData();
  const regional = scope === "provincial" || scope === "municipal";
  const rows = rankings(scope, rankedPersons(live), province.data, city.data);
  const review = scope === "municipal" ? city : province;
  return (
    <div className="wrap">
      <section className="block">
        <p className="kicker">{t.eyebrow}</p>
        <h1>{t.h1}</h1>
        <p className="lead">{t.lead}</p>
      </section>
      <section className="block rankSection" id="local">
        <h2>
          {regional
            ? scope === "municipal"
              ? fr
                ? "Classement municipal"
                : "Municipal leaderboard"
              : fr
                ? "Classement provincial"
                : "Provincial leaderboard"
            : t.boardH2}
        </h2>
        <RankTabs scope={scope} select={select} />
        {scope === "overall" && (
          <p className="sub">
            {fr
              ? "Le total inclut le travail fédéral et les contributions provinciales et municipales acceptées dans cet aperçu."
              : "Overall points include federal work and reviewed provincial and municipal contributions in this preview."}
          </p>
        )}
        {regional && (
          <p className="kicker">{fr ? "Révision locale" : "Local review"}</p>
        )}
        <PointsGuide lang={lang} regional={regional} />
        {regional && !review.data ? (
          <p role="status">
            {review.error || (fr ? "Chargement…" : "Loading…")}
          </p>
        ) : rows.some((p) => p.landed) ? (
          <BoardTable
            rows={rows}
            limit={regional ? undefined : 10}
            showHolding={false}
          />
        ) : (
          <p>
            {fr
              ? "Aucun point pour le moment. Le classement commence à la première intégration acceptée."
              : "No points yet. The first accepted scoring merge will appear here."}
          </p>
        )}
        {scope === "overall" && (province.error || city.error) && (
          <p role="status">
            {fr
              ? "Résultats locaux incomplets."
              : "Some local results are unavailable."}
          </p>
        )}
      </section>
      {!regional && (
        <section className="block">
          <h2>{t.everyoneH2}</h2>
          <AllContributorsTable lang={lang} all={rows} />
        </section>
      )}
    </div>
  );
}

function AllContributorsTable({
  lang,
  all,
}: {
  all: Rank[];
  lang: "en" | "fr";
}) {
  const t = dict[lang].contributors;
  const live = useSiteData();

  const people = new Map(live.contributors?.map((c) => [c.login, c]));
  const repo = "https://github.com/richardsondx/lean-canadian-law";
  const fr = lang === "fr";
  const labels = fr
    ? ["Commits", "PR intégrées", "En cours"]
    : ["Commits", "Merged PRs", "In progress"];
  return (
    <>
      <p className="sub">
        {fr
          ? "Les commits sur main incluent les envois directs et les modifications intégrées par demande de fusion (PR), sauf les commits de fusion. Les PR sont attribuées à leur auteur. La colonne « En cours » compte les PR ouvertes et les réservations sans PR associée. Ces trois colonnes ne changent pas les points."
          : "Commits include direct pushes and work merged into main, excluding merge commits. Merged PRs credit whoever opened the pull request. In progress counts open PRs and claims without a matching PR. These three columns don’t affect points."}
      </p>
      <div style={{ overflowX: "auto" }}>
        <table className="all-contributors">
          <thead>
            <tr>
              <th>{t.colContributor}</th>
              <th>{t.colBlocks}</th>
              <th>{t.colChecks}</th>
              <th>{t.colRules}</th>
              {labels.map((label) => (
                <th key={label}>{label}</th>
              ))}
              <th>{t.colPoints}</th>
            </tr>
          </thead>
          <tbody>
            {all.map((p) => {
              const c = people.get(p.github);
              const commits = c?.landed.commits;
              const merged = c?.landed.mergedPrs ?? [];
              const open = c?.waiting.openPrs ?? [];
              const claims = (c?.waiting.claims ?? []).filter(
                (cl) =>
                  !open.some(
                    (pr) =>
                      pr.number === cl.pr ||
                      (pr.block && pr.block === cl.block),
                  ),
              );
              const pending = [...open, ...claims];
              return (
                <tr key={p.github}>
                  <td data-label={t.colContributor}>
                    <span className="contributor-cell">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        className="avatar"
                        src={p.avatar}
                        alt={`@${p.github}`}
                        width={34}
                        height={34}
                        loading="lazy"
                      />
                      <Link href={`/a/${p.github}`}>@{p.github}</Link>
                    </span>
                  </td>
                  <td data-label={t.colBlocks}>{p.written}</td>
                  <td data-label={t.colChecks}>{p.checked + p.judge}</td>
                  <td data-label={t.colRules}>{p.rules}</td>
                  <td data-label={labels[0]}>
                    {commits ? (
                      <a href={`${repo}/commits/main/?author=${p.github}`}>
                        {commits}
                      </a>
                    ) : (
                      (commits ?? "—")
                    )}
                  </td>
                  <td data-label={labels[1]}>
                    {!c ? (
                      "—"
                    ) : merged.length ? (
                      <a
                        href={
                          merged.length === 1
                            ? merged[0].url
                            : `${repo}/pulls?q=is%3Apr+is%3Amerged+author%3A${p.github}`
                        }
                      >
                        {merged.length}
                      </a>
                    ) : (
                      0
                    )}
                  </td>
                  <td data-label={labels[2]}>
                    {!c ? (
                      "—"
                    ) : pending.length === 1 && pending[0].number ? (
                      <a href={pending[0].url}>1</a>
                    ) : pending.length > 1 ? (
                      <details>
                        <summary style={{ cursor: "pointer" }}>
                          {pending.length}
                        </summary>
                        {pending.map((item) => (
                          <div key={item.number ?? item.block ?? item.url}>
                            <a href={item.url}>
                              {item.number ? "#" + item.number : item.block}
                            </a>
                          </div>
                        ))}
                      </details>
                    ) : (
                      pending.length
                    )}
                  </td>
                  <td data-label={t.colPoints}>
                    <strong>{p.points}</strong>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}
