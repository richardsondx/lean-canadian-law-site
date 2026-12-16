"use client";
import { displayDate } from "@/lib/toronto.mjs";
import Link from "next/link";
import { useLanguage } from "@/components/LanguageProvider";
import { boardEntries, blocks } from "@/lib/data";
import { useSiteData, rankedPersons } from "@/lib/site-data";
import { dict, fill, blockTitle } from "@/lib/i18n";
export default function ProfileView({ username }: { username: string }) {
  const { lang } = useLanguage();
  const t = dict[lang].profile;
  const e = boardEntries.find(x => x.github === username)!;
  const blockName = (id: string) => {
    const b = blocks.find(x => x.id === id);
    return b ? blockTitle(b.id, b.title, lang) : id;
  };
  const fmtDate = (d: string) => displayDate(d, lang === "fr" ? "fr-CA" : "en-US", { year: "numeric", month: "long", day: "numeric" });
  // The latest state from the live JSON, so this page never waits for
  // a rebuild to show a new claim, pull request, or merge.
  const live = useSiteData();
  const ranked = rankedPersons(live);
  const person = ranked.find(p => p.github === username);
  const liveMerged = live.contributors?.find(c => c.login === username)?.landed.mergedPrs ?? [];
  const liveOpen = live.submissions.open.filter(p => p.author === username);
  const liveClaims = live.submissions.claims.filter(c => c.author === username);
  const liveHeld = live.blocks.filter(b => (b.holder ?? "").replace(/\s*\([^)]*\)\s*$/, "").trim() === username);
  return (<div className="wrap">
    <div className="hero hero-compact">
      <p className="eyebrow">{t.eyebrow}</p>
      <div className="profile-head">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="avatar-lg" src={`https://github.com/${e.github}.png?size=192`} alt={`@${e.github}`} width={84} height={84} />
        <h1>@{e.github}</h1>
      </div>
      <p className="lead"><a href={`https://github.com/${e.github}`} target="_blank" rel="noreferrer">{fill(t.onGithub, { github: e.github })}</a>{person?.landed && <> · {t.rankLabel}: #{ranked.indexOf(person) + 1}</>}</p>
    </div>
    <section className="block">
      <div className="profile-stats">
        <div className="card"><div className="stat-num">{person?.written ?? 0}</div><div className="stat-label">{dict[lang].contributors.colBlocks}</div></div>
        <div className="card"><div className="stat-num">{(person?.checked ?? 0) + (person?.judge ?? 0)}</div><div className="stat-label">{dict[lang].contributors.colChecks}</div></div>
        <div className="card"><div className="stat-num">{person?.rules ?? 0}</div><div className="stat-label">{t.statRules}</div></div>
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
      {(liveMerged.length > 0 || liveOpen.length > 0 || liveClaims.length > 0 || liveHeld.length > 0) && (<>
        <h3 style={{marginTop:34}}>{lang === "fr" ? "Le plus récent, depuis GitHub." : "The latest, from GitHub."}</h3>
        <ul className="activity-list" style={{marginTop:12}}>
          {liveHeld.map(b => (<li key={"h"+b.id}>{lang === "fr" ? "Détient" : "Holds"} <Link href={`/b/${b.id}`}>{blockName(b.id)}</Link> <span className="muted">({b.status})</span></li>))}
          {liveMerged.map(p => (<li key={"m"+p.number}><a href={p.url}>#{p.number} {p.title}</a> <span className="muted">({lang === "fr" ? "fusionné" : "merged"}{p.mergedAt ? ` ${fmtDate(p.mergedAt)}` : ""})</span></li>))}
          {liveOpen.map(p => (<li key={"o"+p.number}><a href={p.url}>#{p.number} {p.title}</a> <span className="muted">({lang === "fr" ? "ouvert" : "open"})</span></li>))}
          {liveClaims.map(c => (<li key={"c"+c.number}><a href={c.url}>{lang === "fr" ? "Réservation" : "Claim"} #{c.number}</a> <span className="muted">(<Link href={`/b/${c.block}`}>{blockName(c.block ?? "")}</Link>)</span></li>))}
        </ul>
      </>)}
      <p className="sub" style={{marginTop:24}}><Link href="/contributors">{t.backBoard}</Link></p>
    </section>
  </div>);
}
