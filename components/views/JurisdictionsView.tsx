"use client";
import Link from "next/link";
import { useLanguage } from "@/components/LanguageProvider";
import { jurisdictions, flagSrc } from "@/lib/data";
import { dict, jurName, jurNote, flagAlt } from "@/lib/i18n";
export default function JurisdictionsView() {
  const { lang } = useLanguage();
  const t = dict[lang].jurisdictions;
  const c = dict[lang].common;
  return (<div className="wrap">
    <div className="hero hero-compact">
      <p className="eyebrow">{t.eyebrow}</p>
      <h1>{t.h1}</h1>
      <p className="lead">{t.lead}</p>
    </div>
    <section className="block">
      <div className="grid c3">
        {jurisdictions.map(j => (
          <div className="card" key={j.slug}>
            <div className="jur-head">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="flag" src={flagSrc(j)} alt={flagAlt(j.slug, j.name, lang)} />
              <h3><Link href={`/jurisdictions/${j.slug}`}>{jurName(j.slug, j.name, lang)}</Link></h3>
            </div>
            <p style={{marginBottom:10}}>{j.repoName}</p>
            <p style={{marginBottom:14}}>{jurNote(j.slug, j.note, lang)}</p>
            <p style={{display:"flex",alignItems:"center",gap:12,flexWrap:"wrap"}}>
              <span className={`status ${j.status === "Done" ? "done" : ""}`}>{c.jurStatus[j.status] ?? j.status}</span>
              <Link href={`/jurisdictions/${j.slug}`}>{t.openPage}</Link>
            </p>
          </div>
        ))}
      </div>
    </section>
  </div>);
}
