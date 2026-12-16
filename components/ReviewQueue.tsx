"use client";
import { displayDate } from "@/lib/toronto.mjs";
import Link from "next/link";
import { useLanguage } from "@/components/LanguageProvider";
import { reviewQueue as bakedQueue, type ReviewQueueItem } from "@/lib/data";
import { useSiteData } from "@/lib/site-data";
import { dict, blockTitle } from "@/lib/i18n";

// The review queue: one live pull request per block, reviewed by
// Steward first in, first out once it passes the mechanical gate.
// Fed by data/review-queue.json, generated from the registry mirror.
// Empty today, and the empty state says so.
export default function ReviewQueue() {
  const { lang } = useLanguage();
  const t = dict[lang].reviewQueue;
  const live = useSiteData();
  // A follow-up stays visible even for a fix without a registry block.
  const byBlock = new Map<string, ReviewQueueItem>();
  const candidates = live.submissions.open.filter(p =>
    !p.draft && !p.awaitingDetermination && p.checks === "green" &&
    (!p.stewardReviewed || p.authorReplied)
  ).sort((a,b) => a.number - b.number);
  for (const p of candidates) {
    const claim = live.submissions.claims.find(c => c.pr === p.number);
    const block = live.blocks.find(b => b.id === (claim?.block ?? p.block));
    if (!block && !p.authorReplied && !claim) continue;
    const key = p.authorReplied || p.kind === "verification" ? `pr-${p.number}` : block?.id ?? claim!.block;
    if (byBlock.has(key)) continue;
    byBlock.set(key, { id: key, title: p.title, holder: p.author, holderGithub: p.author,
      sinceDate: p.createdAt, pr: p.number, reply: p.authorReplied });
  }
  const reviewQueue: ReviewQueueItem[] = live.generatedAt ? [...byBlock.values()] : bakedQueue;
  const fmtDate = (d: string) => displayDate(d, lang === "fr" ? "fr-CA" : "en-US", { year: "numeric", month: "long", day: "numeric" });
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
                <h3>{item.pr ? <a href={`https://github.com/richardsondx/lean-canadian-law/pull/${item.pr}`}>#{item.pr} {item.title}</a> :
                  <Link href={`/b/${item.id}`}>{blockTitle(item.id, item.title, lang)}</Link>}</h3>
                {item.reply && <span>{lang === "fr" ? "Réponse à examiner" : "Author replied · recheck"}</span>}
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
