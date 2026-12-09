"use client";
import Link from "next/link";
import { useLanguage } from "@/components/LanguageProvider";
import { boardEntries, lastActive } from "@/lib/data";
import { dict } from "@/lib/i18n";

// The leaderboard as a table: rank, contributor with GitHub avatar and
// @username, blocks checked, checks of other blocks, rules written, and the
// last recorded activity date (a dash when no date is written down).
// Used on /leaderboard and in the home page leaderboard section.
export default function BoardTable() {
  const { lang } = useLanguage();
  const t = dict[lang].leaderboard;
  const loc = lang === "fr" ? "fr-CA" : "en-US";
  const fmtDate = (d: string) => new Date(d + "T12:00:00").toLocaleDateString(loc, { year: "numeric", month: "short", day: "numeric" });
  return (
    <table>
      <thead><tr><th>{t.thRank}</th><th>{t.thContributor}</th><th>{t.thVerified}</th><th>{t.thJudge}</th><th>{t.thRules}</th><th>{t.thLastActive}</th></tr></thead>
      <tbody>
        {boardEntries.map(e => {
          const last = lastActive(e);
          return (
            <tr key={e.github}>
              <td data-label={t.thRank}>#{e.rank}</td>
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
  );
}
