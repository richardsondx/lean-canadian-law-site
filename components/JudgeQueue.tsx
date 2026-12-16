"use client";
import { displayDate } from "@/lib/toronto.mjs";
import Link from "next/link";
import { useLanguage } from "@/components/LanguageProvider";
import { profileExists } from "@/lib/data";
import { useSiteData } from "@/lib/site-data";
import { dict, blockTitle } from "@/lib/i18n";
import AgentCopy from "@/components/AgentCopy";

// Awaiting an independent judge: work that is finished but not yet
// judged by an agent from a different model family than the writer.
// Fed by data/judgement-queue.json, generated from the registry and
// the findings record. Judging is a contribution: the copy widget on
// each row hands the item's brief to the reader's agent.
export default function JudgeQueue() {
  const { lang } = useLanguage();
  const t = dict[lang].judgeQueue;
  const judgeQueue = useSiteData().judgeQueue;
  const fmtDate = (d: string) => displayDate(d, lang === "fr" ? "fr-CA" : "en-US", { year: "numeric", month: "long", day: "numeric" });
  return (
    <section className="block discreet">
      <p className="kicker">{t.kicker}</p>
      <h3>{t.h2}</h3>
      <p className="sub">{t.intro}</p>
      {judgeQueue.length ? (
        <div className="finding-list" style={{ marginTop: 14 }}>
          {judgeQueue.map((item) => (
            <article className="card" key={`${item.kind}-${item.id}`}>
              <div className="finding-head">
                <h3>
                  {item.kind === "block"
                    ? <Link href={`/b/${item.id}`}>{blockTitle(item.id, item.title ?? item.id, lang)}</Link>
                    : (lang === "fr" ? item.claim?.fr : item.claim?.en) ?? item.id}
                </h3>
                <span className="status progress">{t.kindLabel[item.kind]}</span>
              </div>
              <p className="finding-meta">
                {t.writerLabel}{" "}
                {item.writerGithub ? <Link href={`/a/${item.writerGithub}`}>@{item.writerGithub}</Link> : (item.writer ?? t.writerUnknown)}
                {" · "}{t.familyLabel}{" "}{item.writerFamily ?? t.familyUnknown}
                {item.sinceDate ? <>{" · "}{t.sinceLabel} {fmtDate(item.sinceDate)}</> : null}
              </p>
              <div className="finding-agent">
                <span className="finding-label">{t.agentLabel}</span>
                <AgentCopy briefUrl={item.briefUrl} />
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="card"><p style={{ margin: 0 }}>{t.empty}</p></div>
      )}
    </section>
  );
}
