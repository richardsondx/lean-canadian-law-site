"use client";
import Link from "next/link";
import { useLanguage } from "@/components/LanguageProvider";
import { flagSrc, statusClass } from "@/lib/data";
import JurPeople from "@/components/JurPeople";
import { useSiteData, updatedLabel } from "@/lib/site-data";
import { dict, jurName, jurNote, flagAlt } from "@/lib/i18n";
export default function JurisdictionsView() {
  const { lang } = useLanguage();
  const t = dict[lang].jurisdictions;
  const c = dict[lang].common;
  const jurisdictions = useSiteData().jurisdictions;
  const live = useSiteData();
  return (<div className="wrap">
    <div className="hero hero-compact">
      <p className="eyebrow">{t.eyebrow}</p>
      <h1>{t.h1}</h1>
      <p className="lead">{t.lead}</p>{updatedLabel(live.generatedAt, lang) ? <p className="muted" style={{marginTop:10}}>{updatedLabel(live.generatedAt, lang)}</p> : null}
    </div>
    <section className="block">
      <div className="grid c3">
        {jurisdictions.map(j => (
          <Link className="card jur-card" key={j.slug} href={`/jurisdictions/${j.slug}`}>
            <div className="jur-head">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="flag" src={flagSrc(j)} alt={flagAlt(j.slug, j.name, lang)} />
              <h3>{jurName(j.slug, j.name, lang)}</h3>
            </div>
            <p style={{marginBottom:10}}>{j.repoName}</p>
            <p style={{marginBottom:14}}>{j.status === "Claimed" ? t.claimedNote : j.status === "Skipped" && (lang === "fr" ? j.reasonFr : j.reasonEn) ? (lang === "fr" ? j.reasonFr : j.reasonEn) : jurNote(j.slug, j.note, lang)}</p>
            <span className={`status ${statusClass(j.status)}`}>{c.jurStatus[j.status] ?? j.status}</span>
            <JurPeople people={j.people} />
            {j.claimedBy ? <p className="muted" style={{marginTop:10, marginBottom:0}}>{dict[lang].home.liveHeldBy}<Link href={`/a/${j.claimedBy.login}`}>@{j.claimedBy.login}</Link></p> : null}
          </Link>
        ))}
      </div>
    </section>
  </div>);
}
