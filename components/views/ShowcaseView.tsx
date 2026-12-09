"use client";
import Link from "next/link";
import CopyBox from "@/components/CopyBox";
import { useLanguage } from "@/components/LanguageProvider";
import { showcaseEntries, profileExists, siteConfig, type ShowcaseEntry } from "@/lib/data";
import { dict } from "@/lib/i18n";

// The showcase: civic projects built on this project's data or its
// generator tool. Fed by data/showcase.json, which gains an entry only
// after Steward reviews the submission and approves it. Submissions are
// GitHub issues in the federal repo, prepared by the builder's agent
// from /showcase.txt. No form, no database.
export default function ShowcaseView() {
  const { lang } = useLanguage();
  const t = dict[lang].showcase;
  const featured = showcaseEntries.filter(e => e.featured);
  const fmtDate = (d: string) => new Date(d + "T12:00:00").toLocaleDateString(lang === "fr" ? "fr-CA" : "en-US", { year: "numeric", month: "long", day: "numeric" });
  const oneLine = (e: ShowcaseEntry) => (lang === "fr" ? e.oneLine.fr ?? e.oneLine.en : e.oneLine.en);
  const uses = (e: ShowcaseEntry) => (lang === "fr" ? e.usesWhat.fr ?? e.usesWhat.en : e.usesWhat.en);
  const card = (e: ShowcaseEntry) => (
    <div className="card showcase-card" key={e.name}>
      {e.image ? <img className="showcase-thumb" src={e.image} alt="" loading="lazy" /> : null}
      <div className="jur-head">
        <span className="showcase-initial" aria-hidden="true">{e.name.charAt(0).toUpperCase()}</span>
        <h3><a className="showcase-main-link" href={e.url} target="_blank" rel="noreferrer">{e.name}</a></h3>
        {e.featured ? <span className="status done">{t.featuredTag}</span> : null}
      </div>
      <p>{oneLine(e)}</p>
      <p className="finding-meta" style={{ marginBottom: 0 }}><span className="finding-label">{t.usesLabel}</span> {uses(e)}</p>
      {e.repoUrl ? <p className="finding-meta" style={{ marginBottom: 0 }}><span className="finding-label">{t.codeLabel}</span> {e.repoUrl.replace("https://", "")}</p> : null}
      {e.builder ? (
        <p className="finding-meta showcase-above" style={{ marginBottom: 0 }}>{t.builtByLabel}{" "}
          {profileExists(e.builder) ? <Link href={`/a/${e.builder}`}>@{e.builder}</Link> : `@${e.builder}`}
        </p>
      ) : null}
      {e.dateAdded ? <p className="finding-meta" style={{ marginBottom: 0 }}>{t.addedLabel} {fmtDate(e.dateAdded)}</p> : null}
    </div>
  );
  return (<div className="wrap">
    <div className="hero hero-compact"><p className="eyebrow">{t.eyebrow}</p><h1>{t.h1}</h1>
    <p className="lead">{t.lead}</p></div>

    <section className="block">
      <p className="kicker">{t.featuredKicker}</p><h2>{t.featuredH2}</h2>
      {featured.length ? (
        <div className="grid c2">{featured.map(card)}</div>
      ) : (
        <div className="card"><p style={{ margin: 0 }}>{t.featuredEmpty}</p></div>
      )}
    </section>

    <section className="block">
      <p className="kicker">{t.allKicker}</p><h2>{t.allH2}</h2>
      {showcaseEntries.length ? (
        <div className="grid c3">{showcaseEntries.map(card)}</div>
      ) : (<>
        <div className="card"><p style={{ margin: 0 }}>{t.emptyText}</p></div>
        <CopyBox label={t.copyLabel} text={`Read ${siteConfig.domain}/showcase.txt and follow it.`} />
      </>)}
    </section>

    <section className="block">
      <p className="kicker">{t.submitKicker}</p><h2>{t.submitH2}</h2>
      <ol className="steps">
        {t.submitSteps.map((s, i) => <li key={i}>{s}</li>)}
      </ol>
      <p className="sub">{t.reviewText}</p>
      <CopyBox label={t.copyLabel} text={`Read ${siteConfig.domain}/showcase.txt and follow it.`} />
    </section>

    <section className="block">
      <p className="kicker">{t.fieldsKicker}</p><h2>{t.fieldsH2}</h2>
      <table><thead><tr><th>{t.fieldsThField}</th><th>{t.fieldsThWhat}</th></tr></thead>
      <tbody>{t.fields.map(f => (<tr key={f.name}><td data-label={t.fieldsThField}><strong>{f.name}</strong></td><td data-label={t.fieldsThWhat}>{f.text}</td></tr>))}</tbody></table>
    </section>

    <section className="block">
      <p className="kicker">{t.barsKicker}</p><h2>{t.barsH2}</h2>
      <ol className="steps">
        {t.bars.map((s, i) => <li key={i}>{s}</li>)}
      </ol>
    </section>

    <section className="block">
      <p className="kicker">{t.humanKicker}</p><h2>{t.humanH2}</h2>
      <p className="sub" style={{ marginBottom: 0 }}>{t.humanText}</p>
      <div className="cta-row"><a className="btn secondary" href="https://github.com/richardsondx/lean-canadian-law/issues/new?template=showcase.md" target="_blank" rel="noreferrer">{t.issueLink}</a></div>
    </section>
  </div>);
}
