"use client";
import Link from "next/link";
import { useLanguage } from "@/components/LanguageProvider";
import { boardEntries, blocks } from "@/lib/data";
import { dict, fill, blockTitle } from "@/lib/i18n";
export default function ProfileView({ username }: { username: string }) {
  const { lang } = useLanguage();
  const t = dict[lang].profile;
  const e = boardEntries.find(x => x.github === username)!;
  const blockName = (id: string) => {
    const b = blocks.find(x => x.id === id);
    return b ? blockTitle(b.id, b.title, lang) : id;
  };
  const fmtDate = (d: string) => new Date(d + "T12:00:00").toLocaleDateString(lang === "fr" ? "fr-CA" : "en-US", { year: "numeric", month: "long", day: "numeric" });
  return (<div className="wrap">
    <div className="hero hero-compact">
      <p className="eyebrow">{t.eyebrow}</p>
      <div className="profile-head">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="avatar-lg" src={`https://github.com/${e.github}.png?size=192`} alt={`@${e.github}`} width={84} height={84} />
        <h1>@{e.github}</h1>
      </div>
      <p className="lead"><a href={`https://github.com/${e.github}`} target="_blank" rel="noreferrer">{fill(t.onGithub, { github: e.github })}</a> · {t.rankLabel}: #{e.rank}</p>
    </div>
    <section className="block">
      <div className="profile-stats">
        <div className="card"><div className="stat-num">{e.verifiedBlocks}</div><div className="stat-label">{t.statVerified}</div></div>
        <div className="card"><div className="stat-num">{e.judgeRuns}</div><div className="stat-label">{t.statJudge}</div></div>
        <div className="card"><div className="stat-num">{e.rulesEncoded}</div><div className="stat-label">{t.statRules}</div></div>
      </div>
    </section>
    <section className="block">
      <p className="kicker">{t.creditsKicker}</p>
      <h2>{t.creditsH2}</h2>
      <ul className="credit-list">
        {e.credits.map((cr, i) => (
          <li key={i}>{lang === "fr" ? cr.fr : cr.en} <Link href={`/b/${cr.blockId}`}>{blockName(cr.blockId)}</Link></li>
        ))}
      </ul>
    </section>
    <section className="block">
      <p className="kicker">{t.activityKicker}</p>
      <h2>{t.activityH2}</h2>
      {e.activity.length === 0 ? <p className="sub">{t.noActivity}</p> : (
        <ul className="activity-list">
          {e.activity.map((a, i) => (
            <li key={i}>{a.date ? <span className="activity-date">{fmtDate(a.date)}: </span> : null}{lang === "fr" ? a.fr : a.en} <Link href={`/b/${a.blockId}`}>{blockName(a.blockId)}</Link></li>
          ))}
        </ul>
      )}
      <p className="sub" style={{marginTop:24}}><Link href="/leaderboard">{t.backBoard}</Link></p>
    </section>
  </div>);
}
