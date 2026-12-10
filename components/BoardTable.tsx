"use client";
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
// rule count, a verification run adds a check). A person with a claim
// and no landed work yet is not ranked: they stand in an unranked line
// under the table, named with the block they hold, until a credit lands.
export default function BoardTable() {
  const { lang } = useLanguage();
  const t = dict[lang].leaderboard;
  const live = useSiteData();
  const loc = lang === "fr" ? "fr-CA" : "en-US";
  const fmtDate = (d: string) => new Date(d + "T12:00:00").toLocaleDateString(loc, { year: "numeric", month: "short", day: "numeric" });

  const ranked = rankedPersons(live).filter(p => p.landed);
  const rankedNames = new Set(ranked.map(p => p.github));

  const holding: { block: (typeof live.blocks)[number]; github: string }[] = [];
  const seenHold = new Set<string>();
  const addHold = (blockId: string | null, github: string | null) => {
    if (!blockId || !github || github.endsWith("[bot]") || rankedNames.has(github)) return;
    const block = live.blocks.find(b => b.id === blockId);
    if (!block) return;
    const key = github + "|" + blockId;
    if (seenHold.has(key)) return;
    seenHold.add(key);
    holding.push({ block, github });
  };
  for (const b of live.blocks) if (b.status === "claimed" || b.status === "in-review") addHold(b.id, holderUsername(b.holder));
  for (const cl of live.submissions.claims) addHold(cl.block, cl.author);

  return (
    <>
    <table>
      <thead><tr><th>{t.thRank}</th><th>{t.thContributor}</th><th>{t.thVerified}</th><th>{t.thJudge}</th><th>{t.thRules}</th><th>{t.thLastActive}</th></tr></thead>
      <tbody>
        {ranked.map((p, i) => (
          <tr key={p.github}>
            <td data-label={t.thRank}>#{i + 1}</td>
            <td data-label={t.thContributor}>
              <span className="contributor-cell">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img className="avatar" src={p.avatar} alt={`@${p.github}`} width={34} height={34} loading="lazy" />
                <Link href={`/a/${p.github}`}>@{p.github}</Link>
              </span>
            </td>
            <td data-label={t.thVerified}>{p.checked}</td>
            <td data-label={t.thJudge}>{p.judge}</td>
            <td data-label={t.thRules}>{p.rules}</td>
            <td data-label={t.thLastActive}>{p.last ? fmtDate(p.last) : "-"}</td>
          </tr>
        ))}
      </tbody>
    </table>
    {holding.map(u => (
      <p className="sub" key={u.github + u.block.id} style={{ marginTop: 14 }}>
        {t.holdingLine} <Link href={`/a/${u.github}`}>@{u.github}</Link> ({blockTitle(u.block.id, u.block.title, lang)})
      </p>
    ))}
    </>
  );
}
