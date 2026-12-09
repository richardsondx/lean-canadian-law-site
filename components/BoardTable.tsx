"use client";
import Link from "next/link";
import { useLanguage } from "@/components/LanguageProvider";
import { boardEntries, blocks, holderUsername, lastActive } from "@/lib/data";
import { dict, blockTitle } from "@/lib/i18n";

// The leaderboard as a table: rank, contributor with GitHub avatar and
// @username, blocks checked, checks of other blocks, rules written, and the
// last recorded activity date (a dash when no date is written down).
// Used on /leaderboard and in the home page leaderboard section.
// Only a contributor with at least one recorded credit is ranked. A
// person who holds a claim with no verified work recorded yet is not
// ranked: they stand in an unranked line under the table, named with
// the block they hold, until a credit lands.
export default function BoardTable() {
  const { lang } = useLanguage();
  const t = dict[lang].leaderboard;
  const loc = lang === "fr" ? "fr-CA" : "en-US";
  const fmtDate = (d: string) => new Date(d + "T12:00:00").toLocaleDateString(loc, { year: "numeric", month: "short", day: "numeric" });
  const hasCredit = (e: (typeof boardEntries)[number]) => e.verifiedBlocks > 0 || e.judgeRuns > 0 || e.rulesEncoded > 0;
  const ranked = boardEntries.filter(hasCredit);
  const rankedNames = new Set(ranked.map(e => e.github));
  const unrankedHolders = blocks
    .filter(b => b.status === "claimed" || b.status === "in-review")
    .map(b => ({ block: b, github: holderUsername(b.holder) }))
    .filter((u): u is { block: (typeof blocks)[number]; github: string } => !!u.github && !rankedNames.has(u.github));
  return (
    <>
    <table>
      <thead><tr><th>{t.thRank}</th><th>{t.thContributor}</th><th>{t.thVerified}</th><th>{t.thJudge}</th><th>{t.thRules}</th><th>{t.thLastActive}</th></tr></thead>
      <tbody>
        {ranked.map((e, i) => {
          const last = lastActive(e);
          return (
            <tr key={e.github}>
              <td data-label={t.thRank}>#{i + 1}</td>
              <td data-label={t.thContributor}>
                <span className="contributor-cell">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img className="avatar" src={`https://github.com/${e.github}.png?size=64`} alt={`@${e.github}`} width={34} height={34} loading="lazy" />
                  <Link href={`/a/${e.github}`}>@{e.github}</Link>
                </span>
              </td>
              <td data-label={t.thVerified}>{e.verifiedBlocks}</td>
              <td data-label={t.thJudge}>{e.judgeRuns}</td>
              <td data-label={t.thRules}>{e.rulesEncoded}</td>
              <td data-label={t.thLastActive}>{last ? fmtDate(last) : "-"}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
    {unrankedHolders.map(u => (
      <p className="sub" key={u.block.id} style={{ marginTop: 14 }}>
        {t.holdingLine} <Link href={`/a/${u.github}`}>@{u.github}</Link> ({blockTitle(u.block.id, u.block.title, lang)})
      </p>
    ))}
    </>
  );
}
