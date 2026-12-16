"use client";
import { displayDate } from "@/lib/toronto.mjs";
import { useLanguage } from "@/components/LanguageProvider";
import { auditCorrections, changelogEntries } from "@/lib/data";
import { dict } from "@/lib/i18n";

// The changelog page: the dated public record of what changed in the
// law data, the rules, and how the project is run. Entries come from
// data/changelog.json, the baked copy of the federal repo
// CHANGELOG.md; the Design Plan grandfather clause turns on these
// dates, so the page is a record, not a news feed.
export default function ChangelogView() {
  const { lang } = useLanguage();
  const t = dict[lang].changelog;
  const corrections = new Set(auditCorrections.map(event => event.id));
  const fmtDate = (d: string) => displayDate(d, lang === "fr" ? "fr-CA" : "en-US", { year: "numeric", month: "long", day: "numeric" });
  return (<div className="wrap">
    <div className="hero hero-compact"><p className="eyebrow">{t.eyebrow}</p><h1>{t.h1}</h1>
    <p className="lead">{t.lead}</p></div>
    <section className="block">
      {changelogEntries.map(e => (
        <article id={e.id} className="changelog-entry" key={e.date + e.title.en}>
          <div className="changelog-date"><strong>{fmtDate(e.date)}</strong><span>{e.date}</span><span className="badge">{t.tags[e.tag] ?? e.tag}</span></div>
          <div><h2>{lang === "fr" ? e.title.fr : e.title.en}</h2><p>{lang === "fr" ? e.body.fr : e.body.en}</p>
            {e.id === "layer-4-meaning" && (
              <p>
                <a href="/contribute/?layer=meaning#layers">{lang === "fr" ? "Explorer les tâches de sens" : "Explore Meaning tasks"} →</a>
                {" · "}
                <a href="https://github.com/richardsondx/lean-canadian-law/blob/main/semantic/labour.md">{lang === "fr" ? "Consulter le projet pilote" : "Read the Canada Labour Code pilot"} ↗</a>
              </p>
            )}
            {e.id && corrections.has(e.id) && (
              <a href={"/contribute/#" + e.id}>{lang === "fr" ? "Voir les corrections" : "View corrections"} →</a>
            )}
          </div>
        </article>
      ))}
      <div className="card changelog-note"><p>{t.note}</p></div>
    </section>
  </div>);
}
