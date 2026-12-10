"use client";
import Link from "next/link";
import { useLanguage } from "@/components/LanguageProvider";
import { boardEntries, learnedJurisdictions, judgeRecords } from "@/lib/data";
import { useSiteData } from "@/lib/site-data";
import { dict, fill, jurName } from "@/lib/i18n";

// The stats page: two kinds of numbers. Section 1 counts the work, from
// the site's own data files (registry, leaderboard, federal counts).
// Section 2 counts what the checking learns about the law itself, from
// data/learned.json, which copies each finished jurisdiction repo's
// results/counts.json and names the source field of every fault count.
// No number is estimated: a figure with no recorded source is left out.
export default function StatsView() {
  const { lang } = useLanguage();
  const t = dict[lang].stats;
  const loc = lang === "fr" ? "fr-CA" : "en-US";
  const fmt = (n: number) => n.toLocaleString(loc);
  const fmtDate = (d: string) => new Date(d + "T12:00:00").toLocaleDateString(loc, { year: "numeric", month: "long", day: "numeric" });

  const live = useSiteData();
  const blocks = live.blocks;
  const jurisdictions = live.jurisdictions;
  const counts = live.counts;
  const rulesDone = blocks.filter(b => b.status === "done").length;
  const jurDone = jurisdictions.filter(j => j.status === "Done").length;
  const rulesWritten = live.rulesWritten ?? boardEntries.reduce((n, e) => n + e.rulesEncoded, 0);
  const jurBySlug = new Map(jurisdictions.map(j => [j.slug, j]));

  return (<div className="wrap">
    <div className="hero hero-compact"><p className="eyebrow">{t.eyebrow}</p><h1>{t.h1}</h1>
    <p className="lead">{t.lead}</p></div>

    <section className="block">
      <h2>{t.workH2}</h2>
      <div className="grid c4" style={{ marginTop: 18 }}>
        <div className="card"><div className="stat-num">{rulesDone} / {blocks.length}</div><div className="stat-label">{fill(t.tileRulesDone, { total: blocks.length })}</div></div>
        <div className="card"><div className="stat-num">{jurDone} / {jurisdictions.length}</div><div className="stat-label">{t.tileJurDone}</div></div>
        <div className="card"><div className="stat-num">{fmt(counts.sections)}</div><div className="stat-label">{t.tileSections}</div></div>
        <div className="card"><div className="stat-num">{fmt(rulesWritten)}</div><div className="stat-label">{t.tileRulesWritten}</div></div>
      </div>

      <h3 style={{ marginTop: 34 }}>{t.runsH3}</h3>
      <p className="sub">{t.runsCoverage}</p>
      <div className="card" style={{ marginTop: 14 }}>
        <ul className="activity-list">
          {t.runs.map((r, i) => <li key={i}>{r}</li>)}
        </ul>
      </div>

      <h3 style={{ marginTop: 34 }}>{t.errorsH3}</h3>
      <div className="card" style={{ marginTop: 14 }}>
        <ul className="activity-list">
          {t.errors.map((r, i) => <li key={i}>{r}</li>)}
        </ul>
      </div>

      <h3 style={{ marginTop: 34 }}>{t.scoreH3}</h3>
      <p className="sub">{t.scoreIntro}</p>
      {judgeRecords.map(j => (
        <div className="card" key={j.blockId} style={{ marginTop: 14 }}>
          <p style={{ margin: "0 0 8px" }}><strong>{j.family}</strong> · {j.model} · {j.via}</p>
          <ul className="activity-list">
            <li>{fill(t.scoreBlock, { date: fmtDate(j.date) })}</li>
            <li>{fill(t.scoreScope, { rules: j.rulesJudged, fields: j.fieldsJudged, total: j.fieldsTotal })}</li>
            <li>{fill(t.scoreResult, { defects: j.realDefects, rate: lang === "fr" ? String(j.ratePercent).replace(".", ",") : j.ratePercent })}</li>
            {j.stoppedEarly ? <li>{fill(t.scoreStopped, { n: j.unjudgedRules })}</li> : null}
          </ul>
        </div>
      ))}
      <p className="sub" style={{ marginTop: 14 }}>{t.scoreNote}</p>
    </section>

    <section className="block">
      <h2>{t.learnedH2}</h2>
      <p className="sub" style={{ marginTop: 10 }}>{t.learnedIntro}</p>
      <div style={{ display: "grid", gap: 14, marginTop: 18 }}>
        {learnedJurisdictions.map(lj => {
          const j = jurBySlug.get(lj.slug);
          return (
            <div className="card" key={lj.slug}>
              <h3>{j ? jurName(j.slug, j.name, lang) : lj.slug}</h3>
              <p style={{ marginTop: 6 }}><a href={lj.repoUrl}>{lj.repo}</a></p>
              <p style={{ marginTop: 10 }}>{fill(t.corpusLine, { instruments: fmt(lj.instruments), sections: fmt(lj.sections), subdivisions: fmt(lj.subdivisions), refs: fmt(lj.refsChecked) })}</p>
              <ul className="activity-list" style={{ marginTop: 14 }}>
                {lj.faults.map(f => (
                  <li key={f.key}>
                    <strong>{fmt(f.count)}</strong> · {t.faultLabels[f.key as keyof typeof t.faultLabels]}<br />
                    <span className="muted">{t.faultMeanings[f.key as keyof typeof t.faultMeanings]}</span>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
      <p style={{ marginTop: 18 }}>{t.learnedClosing}</p>
      <p style={{ marginTop: 10 }}><Link href="/findings">{t.learnedCta}</Link></p>
      <p className="sub" style={{ marginTop: 18 }}>{t.sourcesNote}</p>
    </section>
  </div>);
}
