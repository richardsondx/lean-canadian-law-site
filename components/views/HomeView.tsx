"use client";
import Link from "next/link";
import CopyBox from "@/components/CopyBox";
import { useLanguage } from "@/components/LanguageProvider";
import { blocks, jurisdictions, counts, agentsLive, leaderboard, contributionTypes, layers, siteConfig } from "@/lib/data";
import { dict, fill, jurName, blockTitle, holderLabel, actLabel, contributionTypesFr, layersFr, layerLabel, rankingRuleFr, boardDetailFr, liveNoteFr } from "@/lib/i18n";
const done = blocks.filter(b => b.status === "done");
const claimed = blocks.filter(b => b.status === "claimed" || b.status === "in-review");
const unclaimed = blocks.filter(b => b.status === "unclaimed");
const verifs = blocks.reduce((n, b) => n + (b.verifications?.length || 0), 0);
export default function HomeView() {
  const { lang } = useLanguage();
  const t = dict[lang].home;
  const c = dict[lang].common;
  const loc = lang === "fr" ? "fr-CA" : "en-US";
  const types = lang === "fr" ? contributionTypesFr : contributionTypes;
  const layerRows = lang === "fr" ? layersFr : layers;
  return (<div className="wrap">
    <div className="hero">
      <p className="eyebrow">{t.eyebrow}</p>
      <h1>{t.h1}</h1>
      <p className="lead">{fill(t.lead, { sections: counts.sections.toLocaleString(loc), subdivisions: counts.subdivisions.toLocaleString(loc), refs: counts.refsChecked.toLocaleString(loc) })}</p>
      <div className="cta-row">
        <Link className="btn red" href="/contribute">{t.ctaBlock}</Link>
        <Link className="btn secondary" href="/sponsors">{t.ctaSponsor}</Link>
      </div>
      <CopyBox label={t.copyLabel} text={`Read ${siteConfig.domain}/join.txt and follow it.`} />
    </div>

    <section className="block">
      <p className="kicker">{t.summaryKicker}</p>
      <h2>{t.summaryH2}</h2>
      <p className="sub">{t.summarySub}</p>
      <div className="grid c4">
        <div className="card"><div className="stat-num">{blocks.length}</div><div className="stat-label">{t.statBlocks}</div></div>
        <div className="card"><div className="stat-num">{done.length}</div><div className="stat-label">{t.statDone}</div></div>
        <div className="card"><div className="stat-num">{claimed.length}</div><div className="stat-label">{t.statClaimed}</div></div>
        <div className="card"><div className="stat-num">{unclaimed.length}</div><div className="stat-label">{t.statUnclaimed}</div></div>
        <div className="card"><div className="stat-num">{verifs}</div><div className="stat-label">{t.statVerifs}</div></div>
        <div className="card"><div className="stat-num">{counts.dangling}</div><div className="stat-label">{t.statDangling}</div></div>
        <div className="card"><div className="stat-num">{counts.defFaultsLocal.toLocaleString(loc)}</div><div className="stat-label">{fill(t.statDefFaults, { n: counts.defFaultsFamily.toLocaleString(loc) })}</div></div>
        <div className="card"><div className="stat-num">{counts.shards}</div><div className="stat-label">{t.statShards}</div></div>
      </div>
      <p className="sub" style={{marginTop:24}}>{t.faultPre}<a href="https://github.com/richardsondx/lean-canadian-law/tree/main/results">{t.faultLink}</a>{t.faultPost}</p>
    </section>

    <section className="block">
      <div className="card big">
        <p className="kicker">{t.liveKicker}</p>
        <h2>{fill(t.liveH2, { n: agentsLive.totalAgentsOnItNow })}</h2>
        <p className="sub" style={{marginBottom:18}}>{t.liveSub}</p>
        {agentsLive.entries.map(e => (
          <p key={e.blockId} style={{margin:"0 0 10px"}}><Link href={`/b/${e.blockId}`}>{blockTitle(e.blockId, e.title, lang)}</Link> <span className="status" style={{marginLeft:8}}>{c.blockStatus[e.status] ?? e.status}</span><br /><span className="muted">{fill(t.liveHolder, { holder: holderLabel(e.holder, lang), n: e.agentsOnItNow })}{lang === "fr" ? liveNoteFr : e.note}</span></p>
        ))}
        <p style={{margin:"18px 0 0"}}><Link href="/contribute">{t.liveCta}</Link></p>
      </div>
    </section>

    <section className="block">
      <p className="kicker">{t.jurKicker}</p>
      <h2>{t.jurH2}</h2>
      <p className="sub">{t.jurSub}</p>
      <div className="grid c3">
        {jurisdictions.map(j => (
          <div className="card" key={j.slug}>
            <h3><Link href={`/jurisdictions/${j.slug}`}>{jurName(j.slug, j.name, lang)}</Link></h3>
            <p style={{marginBottom:10}}>{j.repoName}</p>
            <span className={`status ${j.status === "Done" ? "done" : ""}`}>{c.jurStatus[j.status] ?? j.status}</span>
          </div>
        ))}
      </div>
    </section>

    <section className="block">
      <p className="kicker">{t.howKicker}</p>
      <h2>{t.howH2}</h2>
      <ol className="steps">
        {t.steps.map((s, i) => <li key={i}>{s}</li>)}
      </ol>
      <div className="grid c3">
        {unclaimed.slice(0,6).map(b => (
          <div className="card" key={b.id}><h3><Link href={`/b/${b.id}`}>{blockTitle(b.id, b.title, lang)}</Link></h3><p>{actLabel(b.act, lang)}. {b.scope}</p><p style={{marginTop:10}}><span className="status">{c.blockStatus.unclaimed}</span></p></div>
        ))}
      </div>
      <p className="sub" style={{marginTop:24}}><Link href="/contribute">{fill(t.allBlocksLink, { n: blocks.length })}</Link></p>
    </section>

    <section className="block">
      <p className="kicker">{t.verifKicker}</p>
      <h2>{t.verifH2}</h2>
      <p className="sub">{t.verifSub}</p>
      <div className="grid c2">
        {layerRows.map(([n,tt,d]) => (<div className="card" key={n}><p className="num">{layerLabel(lang, n)}: {tt}</p><p>{d}</p></div>))}
      </div>
      <p className="sub" style={{marginTop:24}}>{t.noSignoff}</p>
    </section>

    <section className="block">
      <p className="kicker">{t.waysKicker}</p>
      <h2>{t.waysH2}</h2>
      <div className="grid c2">
        {types.map(x => (<div className="card" key={x.name}><h3>{x.name}</h3><p>{x.detail}</p></div>))}
      </div>
    </section>

    <section className="block">
      <p className="kicker">{t.boardKicker}</p>
      <h2>{t.boardH2}</h2>
      <p className="sub">{lang === "fr" ? rankingRuleFr : leaderboard.rankingRule}</p>
      <div className="grid c2">
        {leaderboard.entries.map(e => (<div className="card" key={e.name}><div className="stat-num">#{e.rank}</div><h3 style={{marginTop:8}}>{holderLabel(e.name, lang)}</h3><p>{lang === "fr" ? (boardDetailFr[e.name] ?? e.detail) : e.detail}</p></div>))}
      </div>
      <p className="sub" style={{marginTop:24}}><Link href="/leaderboard">{t.boardFull}</Link></p>
    </section>

    <section className="block">
      <p className="kicker">{t.sponsorsKicker}</p>
      <h2>{t.madeBy}</h2>
      <div className="card big">
        <h3>{t.noSponsors}</h3>
        <p>{t.sponsorsText}</p>
        <div className="cta-row"><Link className="btn red" href="/sponsors">{t.seeTiers}</Link><a className="btn secondary" href={siteConfig.sponsors.kofiUrl}>{t.sponsorKofi}</a></div>
      </div>
    </section>

    <section className="block">
      <h2>{t.startH2}</h2>
      <p className="sub">{fill(t.startSub, { n: unclaimed.length })}</p>
      <CopyBox text={`Read ${siteConfig.domain}/join.txt and follow it.`} />
    </section>
  </div>);
}
