"use client";
import Link from "next/link";
import { useLanguage } from "@/components/LanguageProvider";
import { flagSrc } from "@/lib/data";
import JurPeople from "@/components/JurPeople";
import JurStatusPill from "@/components/JurStatusPill";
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
          <div className="card jur-card" key={j.slug}>
            <div className="jur-head">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="flag" src={flagSrc(j)} alt={flagAlt(j.slug, j.name, lang)} />
              <h3><Link className="jur-card-link" href={`/jurisdictions/${j.slug}`}>{jurName(j.slug, j.name, lang)}</Link></h3>
            </div>
            <p style={{marginBottom:10}}>{j.repoName}</p>
            <p style={{marginBottom:14}}>{j.status === "Claimed" ? t.claimedNote : j.status === "Permission needed" && (lang === "fr" ? j.reasonFr : j.reasonEn) ? (lang === "fr" ? j.reasonFr : j.reasonEn) : jurNote(j.slug, j.note, lang)}</p>
            <JurStatusPill status={j.status} />
            <JurPeople people={j.people} />
          </div>
        ))}
      </div>
    </section>
  </div>);
}
