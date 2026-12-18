"use client";
import { displayDate } from "@/lib/toronto.mjs";
import { useState } from "react";
import Link from "next/link";
import { useLanguage } from "@/components/LanguageProvider";
import { findings as builtFindings, findingStatusClass, type FindingStatus } from "@/lib/data";
import { useSiteData } from "@/lib/site-data";
import { dict } from "@/lib/i18n";
import AgentCopy from "@/components/AgentCopy";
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
        <div className="filter-row" role="group" aria-label={t.stage}>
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
            <article className="card" key={f.issueUrl ?? f.id}>
              <div className="finding-head">
                <h3>{lang === "fr" ? f.claim.fr : f.claim.en}</h3>
                <span className={`status ${findingStatusClass(f.status)}`}>{t.statuses[f.status]}</span>
              </div>
              <p className="finding-meta">
                <a href={f.repoUrl}>{f.repo}</a> · {f.jurisdiction} · {t.filedLabel} {fmtDate(f.filedOn)} · {t.reporterLabel}{" "}
                {f.reporterGithub ? <Link href={`/a/${f.reporterGithub}`}>@{f.reporterGithub}</Link> : t.reporterAnon}
              </p>
              <p><span className="finding-label">{t.sampleLabel}: </span>{lang === "fr" ? f.sample.fr : f.sample.en}</p>
              <p><span className="finding-label">{t.sourceLabel}: </span>{lang === "fr" ? f.source.fr : f.source.en}</p>
              <p className="finding-meta">
                {f.issueUrl ? <a href={f.issueUrl}>{t.issueLink}</a> : t.noIssue}
                {f.reason && reviewReasons[f.reason] && <> · {reviewReasons[f.reason][lang === "fr" ? 1 : 0]}</>}
                {f.evidenceUrl && <> · <a href={f.evidenceUrl}>{lang === "fr" ? "Dossier de validation" : "Validation record"}</a></>}
                {f.fixUrl && <> · <a href={f.fixUrl}>{lang === "fr" ? "Correctif intégré" : "Merged fix"}</a></>}
              </p>
              <div className="finding-agent">
                <span className="finding-label">{t.agentLabel}</span>
                {f.issueUrl && builtStatuses.get(f.id) !== f.status
                  ? <AgentCopy findingId={f.id} issueUrl={f.issueUrl} />
                  : <AgentCopy findingId={f.id} />}
              </div>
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
