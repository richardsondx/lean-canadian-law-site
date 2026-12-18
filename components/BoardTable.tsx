"use client";
import { type Rank } from "./RegionalRanks";
import { displayDate } from "@/lib/toronto.mjs";
import Link from "next/link";
import { useLanguage } from "@/components/LanguageProvider";
import { holderUsername } from "@/lib/data";
import { useSiteData, rankedPersons } from "@/lib/site-data";
import { dict, blockTitle } from "@/lib/i18n";

// The leaderboard as a table: rank, contributor with GitHub avatar and
// @username, blocks checked, checks of other blocks, rules written, and
// the last recorded activity date (a dash when no date is written down).
// Used on /leaderboard, on the Contributors page, and in the home page
// leaderboard section.
//
// Every number reads the live site-data JSON, always: the recorded
// board is the starting point, and merged pull requests from the JSON
// are counted in as they land (a rules block adds its block and its
// rule count, a verification run adds a check). Ranking is by points,
// highest first (rankedPersons sorts by points). A person with a claim
// and no landed work yet is not ranked: they stand in an unranked line
// under the table, named with the block they hold, until a credit lands.
// Callers that pass showHolding={false} (the home page) get the ranked
// table only, with no claim line under it.
export default function BoardTable({
  rows,
  limit,
  showHolding = true,
}: { rows?: Rank[]; limit?: number; showHolding?: boolean } = {}) {
  const { lang } = useLanguage();
  const t = dict[lang].leaderboard;
  const live = useSiteData();
  const loc = lang === "fr" ? "fr-CA" : "en-US";
  const fmtDate = (d: string) =>
    displayDate(d, loc, { year: "numeric", month: "short", day: "numeric" });

  const allRanked: Rank[] = (rows ?? rankedPersons(live)).filter(
    (p) => p.landed,
  );
  const ranked = limit ? allRanked.slice(0, limit) : allRanked;
  const rankedNames = new Set(allRanked.map((p) => p.github));

  const holding: { block: (typeof live.blocks)[number]; github: string }[] = [];
  const seenHold = new Set<string>();
  const addHold = (blockId: string | null, github: string | null) => {
    if (
      !blockId ||
      !github ||
      github.endsWith("[bot]") ||
      rankedNames.has(github)
    )
      return;
    const block = live.blocks.find((b) => b.id === blockId);
    if (!block) return;
    const key = github + "|" + blockId;
    if (seenHold.has(key)) return;
    seenHold.add(key);
    holding.push({ block, github });
  };
  for (const b of live.blocks)
    if (b.status === "claimed" || b.status === "in-review")
      addHold(b.id, holderUsername(b.holder));
  for (const cl of live.submissions.claims) addHold(cl.block, cl.author);

  return (
    <>
      <table className="rankings">
        <thead>
          <tr>
            <th>{t.thRank}</th>
            <th>{t.thContributor}</th>
            <th>{t.thWritten}</th>
            <th>{t.thChecks}</th>
            <th>{t.thRules}</th>
            <th>{t.thPoints}</th>
            <th>{t.thLastActive}</th>
          </tr>
        </thead>
        <tbody>
          {ranked.map((p, i) => (
            <tr key={p.github}>
              <td data-label={t.thRank}>#{i + 1}</td>
              <td data-label={t.thContributor}>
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
              <td data-label={t.thWritten}>{p.written}</td>
              <td data-label={t.thChecks}>{p.checked + p.judge}</td>
              <td data-label={t.thRules}>{p.rules}</td>
              <td data-label={t.thPoints}>
                <strong>{p.points}</strong>
              </td>
              <td data-label={t.thLastActive}>
                {p.last ? fmtDate(p.last) : "-"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {showHolding && holding.length > 0 && (
        <table style={{ marginTop: 28 }}>
          <thead>
            <tr>
              <th>{t.thContributor}</th>
              <th>{t.thBlockHeld}</th>
              <th>{t.thClaim}</th>
            </tr>
          </thead>
          <tbody>
            {holding.map((u) => {
              const claim =
                live.submissions.claims.find(
                  (cl) => cl.author === u.github && cl.block === u.block.id,
                ) ?? null;
              return (
                <tr key={u.github + u.block.id}>
                  <td data-label={t.thContributor}>
                    <span className="contributor-cell">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        className="avatar"
                        src={`https://github.com/${u.github}.png?size=64`}
                        alt={`@${u.github}`}
                        width={34}
                        height={34}
                        loading="lazy"
                      />
                      <Link href={`/a/${u.github}`}>@{u.github}</Link>
                    </span>
                  </td>
                  <td data-label={t.thBlockHeld}>
                    <Link href={`/b/${u.block.id}`}>
                      {blockTitle(u.block.id, u.block.title, lang)}
                    </Link>
                  </td>
                  <td data-label={t.thClaim}>
                    {claim ? (
                      <>
                        <a href={claim.url}>#{claim.number}</a> ·{" "}
                        {fmtDate(claim.createdAt)} · {t.waitingState}
                      </>
                    ) : (
                      t.inRegistry
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </>
  );
}
