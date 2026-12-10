"use client";
import { useLanguage } from "@/components/LanguageProvider";
import BoardTable from "@/components/BoardTable";
import { leaderboard } from "@/lib/data";
import { useSiteData } from "@/lib/site-data";
import { dict, fill, rankingRuleFr } from "@/lib/i18n";
import scoring from "@/lib/scoring.json";
export default function LeaderboardView() {
  const { lang } = useLanguage();
  const t = dict[lang].leaderboard;
  const waiting = useSiteData().waiting;
  return (<div className="wrap"><div className="hero"><p className="eyebrow">{t.eyebrow}</p><h1>{t.h1}</h1>
  <p className="lead">{lang === "fr" ? rankingRuleFr : leaderboard.rankingRule}{t.leadTail}</p></div>
  <section className="block">
    <BoardTable />
    <p className="sub" style={{marginTop:24}}>{t.sub}</p>
    <p className="sub" style={{marginTop:0}}>{t.findingsNote}</p>
  </section>
  <section className="block">
    <h2>{dict[lang].design.scoringTitle}</h2>
    <p className="sub">{dict[lang].design.scoringNote}</p>
    <ul className="activity-list">
      <li>{dict[lang].design.scNewBlock}: <strong>{fill(dict[lang].design.pts, { n: scoring.weights.newBlock })}</strong></li>
      <li>{dict[lang].design.scLift}: <strong>{fill(dict[lang].design.pts, { n: scoring.weights.liftBlock })}</strong></li>
      <li>{dict[lang].design.scBilingual}: <strong>{fill(dict[lang].design.pts, { n: scoring.weights.bilingualProof })}</strong></li>
      <li>{dict[lang].design.scFinding}: <strong>{fill(dict[lang].design.pts, { n: scoring.weights.anomalyFinding })}</strong></li>
      <li>{dict[lang].design.scCheck}: <strong>{fill(dict[lang].design.pts, { n: scoring.weights.independentCheck })}</strong></li>
      <li>{dict[lang].design.scMachinery}: <strong>{fill(dict[lang].design.pts, { n: scoring.weights.machinery })}</strong></li>
      <li>{dict[lang].design.scPerRule}: <strong>{fill(dict[lang].design.pts, { n: scoring.weights.perRule })}</strong></li>
      <li>{dict[lang].design.scPerTyped}: <strong>{fill(dict[lang].design.pts, { n: scoring.weights.perTypedRuleBonus })}</strong></li>
    </ul>
  </section>
  {waiting.length > 0 ? (<section className="block">
    <h2>{t.waitingH2}</h2>
    <p className="sub" style={{marginBottom:20}}>{t.waitingLead}</p>
    <div className="grid c2">
      {waiting.map(w => (
        <div className="card" key={w.author}>
          <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:10}}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={w.avatar} alt="" width={36} height={36} style={{borderRadius:"50%"}} />
            <h3 style={{margin:0}}><a href={`https://github.com/${w.author}`}>@{w.author}</a></h3>
          </div>
          <p style={{marginBottom:6}}>{w.claimsCount + w.registryClaimsCount} {t.waitingClaims} · {w.prsCount} {t.waitingPrs}{w.reviewed > 0 ? <> · {w.reviewed} {t.waitingReviewed}</> : null}</p>
          <p className="muted" style={{marginBottom:6}}>{w.blocks.join(", ")}</p>
          <p className="muted">{t.waitingNoneMerged}</p>
        </div>
      ))}
    </div>
  </section>) : null}
  </div>);
}
