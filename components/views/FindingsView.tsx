"use client";
import { displayDate } from "@/lib/toronto.mjs";
import { useState } from "react";
import Link from "next/link";
import { useLanguage } from "@/components/LanguageProvider";
import { findings as builtFindings, findingStatusClass, type FindingStatus } from "@/lib/data";
import { useSiteData } from "@/lib/site-data";
import { dict } from "@/lib/i18n";
import AgentCopy from "@/components/AgentCopy";
import styles from "./FindingsView.module.css";
import JudgeQueue from "@/components/JudgeQueue";

// The findings board: the public record of every finding and where it
// stands. Fed by the findings record in the live site-data JSON (the
// baked data/findings.json is the fallback), which is written down from
// the finding itself and its gate record. A rejected finding shows its
// reason, the same way an accepted one shows its counts.
const builtStatuses = new Map(builtFindings.map(f => [f.id, f.status]));
const reviewReasons: Record<string, [string, string]> = {
  blocked: ["Review blocked", "Examen bloqué"],
  withdrawn: ["Previous verdict withdrawn", "Décision précédente retirée"],
  adjudication: ["Adjudication requested", "Arbitrage demandé"],
  pack: ["Independent reviewer needed", "Examen indépendant requis"],
};
function inlineCode(text: string) {
  return text.split(/(`[^`]+`)/g).map((part, i) =>
    i % 2 ? <code key={i}>{part.slice(1, -1)}</code> : part
  );
}

const stages = ["filed", "awaiting-validation", "in-review"] as const;
type Stage = typeof stages[number];
type Group = "pending" | Exclude<FindingStatus, Stage>;
const groups: Group[] = ["pending", "confirmed", "fixed", "not-reproduced", "already-known", "out-of-scope"];
export default function FindingsView() {
  const { lang } = useLanguage();
  const t = dict[lang].findings;
  const findings = useSiteData().findings;
  const [group, setGroup] = useState<Group>("pending");
  const [stage, setStage] = useState<Stage | null>(null);
  const pending = findings.filter(f => stages.some(s => s === f.status));
  const results = (id: Group) => id === "pending" ? pending : findings.filter(f => f.status === id);
  const shown = stage ? pending.filter(f => f.status === stage) : results(group);
  const fmtDate = (d: string) => displayDate(d, lang === "fr" ? "fr-CA" : "en-US", { year: "numeric", month: "long", day: "numeric" });
  return (<div className="wrap">
    <div className="hero hero-compact"><p className="eyebrow">{t.eyebrow}</p><h1>{t.h1}</h1>
    <p className="lead">{t.lead}</p></div>
    <section className="block">
      <div className="finding-groups" role="group" aria-label={t.filterLabel}>
        {groups.map(id => (
          <button key={id} type="button" aria-pressed={group === id}
            onClick={() => { setGroup(id); setStage(null); }}>
            <strong>{results(id).length}</strong>{" "}
            {id === "pending" ? t.pending : t.statuses[id]}
          </button>
        ))}
      </div>
      <p className="finding-description" aria-live="polite">{t.descriptions[group]}</p>
      {group === "pending" && (
        <div className={`filter-row ${styles.filters}`} role="group" aria-label={t.stage}>
          <button type="button" className={`chipbtn${stage === null ? " on" : ""}`} aria-pressed={stage === null} onClick={() => setStage(null)}>{t.allPending} · {pending.length}</button>
          {stages.map(s => (
            <button key={s} type="button" className={`chipbtn${stage === s ? " on" : ""}`} aria-pressed={stage === s} onClick={() => setStage(s)}>
              {t.statuses[s]} · {pending.filter(f => f.status === s).length}
            </button>
          ))}
        </div>
      )}
      {shown.length ? (
        <div className="finding-list">
          {shown.map(f => (
            <article className={`card ${styles.finding}`} key={f.issueUrl ?? f.id}>
              <header className={styles.header}>
                <div className={styles.byline}>
                  <div>
                    {t.reporterLabel} {f.reporterGithub ? (
                      <Link className={styles.name} href={`/a/${f.reporterGithub}`}>
                        <span className={styles.avatar} aria-hidden="true">
                          {f.reporterGithub[0].toUpperCase()}
                          <img src={`https://github.com/${f.reporterGithub}.png?size=96`} width={44} height={44}
                            alt="" loading="lazy" onError={e => { e.currentTarget.style.display = "none"; }} />
                        </span>
                        @{f.reporterGithub}
                      </Link>
                    ) : t.reporterAnon}
                    <div className={styles.meta}>
                      <time dateTime={f.filedOn}>{t.filedLabel} {fmtDate(f.filedOn)}</time>
                      <span>{f.jurisdiction}</span>
                      <a href={f.repoUrl}>{f.repo}</a>
                    </div>
                  </div>
                </div>
                <div className={styles.review}>
                  <span className={`status ${findingStatusClass(f.status)}`}>{t.statuses[f.status]}</span>
                  {f.reason && reviewReasons[f.reason]?.[lang === "fr" ? 1 : 0]}
                </div>
              </header>
              <h3>{inlineCode(f.claim[lang])}</h3>
              <details className={styles.details}>
                <summary>{t.detailsLabel}</summary>
                <dl>
                  <div><dt>{t.sampleLabel}</dt><dd>{inlineCode(f.sample[lang])}</dd></div>
                  <div><dt>{t.sourceLabel}</dt><dd>{inlineCode(f.source[lang])}</dd></div>
                </dl>
              </details>
              <footer className={styles.actions}>
                {f.issueUrl ? <a href={f.issueUrl}>{t.issueLink}</a> : t.noIssue}
                {f.evidenceUrl && <a href={f.evidenceUrl}>{lang === "fr" ? "Dossier de validation" : "Validation record"}</a>}
                {f.fixUrl && <a href={f.fixUrl}>{lang === "fr" ? "Correctif intégré" : "Merged fix"}</a>}
                <AgentCopy findingId={f.id} label={t.agentLabel}
                  issueUrl={builtStatuses.get(f.id) !== f.status ? f.issueUrl ?? undefined : undefined} />
              </footer>
            </article>
          ))}
        </div>
      ) : (
        <div className="card"><p style={{ margin: 0 }}>{t.emptyFilter}</p></div>
      )}
      <p className="sub" style={{ marginTop: 18, marginBottom: 0 }}><Link href="/report#corrections">{t.correctionsLine}</Link></p>
      <div className="card" style={{ marginTop: 14 }}>
        <h3>{t.reportCta}</h3>
        <p>{t.reportText}</p>
        <div className="cta-row tight" style={{ marginTop: 16 }}><Link className="btn red" href="/report">{t.reportCta}</Link></div>
      </div>
    </section>
    <JudgeQueue />
  </div>);
}
