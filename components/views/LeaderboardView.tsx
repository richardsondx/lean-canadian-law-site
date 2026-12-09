"use client";
import Link from "next/link";
import { useLanguage } from "@/components/LanguageProvider";
import { leaderboard, boardEntries } from "@/lib/data";
import { dict, holderLabel, rankingRuleFr, boardDetailFr } from "@/lib/i18n";
export default function LeaderboardView() {
  const { lang } = useLanguage();
  const t = dict[lang].leaderboard;
  return (<div className="wrap"><div className="hero"><p className="eyebrow">{t.eyebrow}</p><h1>{t.h1}</h1>
  <p className="lead">{lang === "fr" ? rankingRuleFr : leaderboard.rankingRule}{t.leadTail}</p></div>
  <section className="block"><table><thead><tr><th>{t.thRank}</th><th>{t.thContributor}</th><th>{t.thVerified}</th><th>{t.thJudge}</th><th>{t.thRules}</th><th>{t.thRecord}</th></tr></thead>
  <tbody>{boardEntries.map(e => (<tr key={e.name}><td data-label={t.thRank}>#{e.rank}</td><td data-label={t.thContributor}><Link href={`/a/${e.github}`}>{holderLabel(e.name, lang)}</Link></td><td data-label={t.thVerified}>{e.verifiedBlocks}</td><td data-label={t.thJudge}>{e.judgeRuns}</td><td data-label={t.thRules}>{e.rulesEncoded}</td><td data-label={t.thRecord}>{lang === "fr" ? (boardDetailFr[e.name] ?? e.detail) : e.detail}</td></tr>))}</tbody></table>
  <p className="sub" style={{marginTop:24}}>{t.sub}</p></section></div>);
}
