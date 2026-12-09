"use client";
import Link from "next/link";
import { useLanguage } from "@/components/LanguageProvider";
import { reviewQueue } from "@/lib/data";
import { dict, blockTitle } from "@/lib/i18n";

// The review queue: one live pull request per block, reviewed by
// Steward first in, first out once it passes the mechanical gate.
// Fed by data/review-queue.json, generated from the registry mirror.
// Empty today, and the empty state says so.
export default function ReviewQueue() {
  const { lang } = useLanguage();
  const t = dict[lang].reviewQueue;
  const fmtDate = (d: string) => new Date(d + "T12:00:00").toLocaleDateString(lang === "fr" ? "fr-CA" : "en-US", { year: "numeric", month: "long", day: "numeric" });
  return (
    <section className="block discreet">
      <p className="kicker">{t.kicker}</p>
      <h3>{t.h2}</h3>
      <p className="sub">{t.intro}</p>
      {reviewQueue.length ? (
        <div className="finding-list" style={{ marginTop: 14 }}>
          {reviewQueue.map((item, i) => (
            <article className="card" key={item.id}>
              <div className="finding-head">
                <h3><Link href={`/b/${item.id}`}>{blockTitle(item.id, item.title, lang)}</Link></h3>
                <span className="status progress">{t.positionLabel} {i + 1}</span>
              </div>
              <p className="finding-meta">
                {t.holderLabel}{" "}
                {item.holderGithub ? <Link href={`/a/${item.holderGithub}`}>@{item.holderGithub}</Link> : (item.holder ?? t.holderUnknown)}
                {item.sinceDate ? <>{" · "}{t.sinceLabel} {fmtDate(item.sinceDate)}</> : null}
              </p>
            </article>
          ))}
        </div>
      ) : (
        <div className="card"><p style={{ margin: 0 }}>{t.empty}</p></div>
      )}
    </section>
  );
}
