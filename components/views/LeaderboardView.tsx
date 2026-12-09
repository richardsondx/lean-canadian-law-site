"use client";
import { useLanguage } from "@/components/LanguageProvider";
import BoardTable from "@/components/BoardTable";
import { leaderboard } from "@/lib/data";
import { dict, rankingRuleFr } from "@/lib/i18n";
export default function LeaderboardView() {
  const { lang } = useLanguage();
  const t = dict[lang].leaderboard;
  return (<div className="wrap"><div className="hero"><p className="eyebrow">{t.eyebrow}</p><h1>{t.h1}</h1>
  <p className="lead">{lang === "fr" ? rankingRuleFr : leaderboard.rankingRule}{t.leadTail}</p></div>
  <section className="block">
    <BoardTable />
    <p className="sub" style={{marginTop:24}}>{t.sub}</p>
    <p className="sub" style={{marginTop:0}}>{t.findingsNote}</p>
  </section></div>);
}
