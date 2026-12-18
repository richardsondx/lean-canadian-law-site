"use client";
import { displayDate } from "@/lib/toronto.mjs";
import type { ReactNode } from "react";
import { useLanguage } from "@/components/LanguageProvider";
import { useSiteData } from "@/lib/site-data";
import { dict, fill } from "@/lib/i18n";

const REPO = "https://github.com/richardsondx/lean-canadian-law";

export interface ActivityEvent { label?: string; date: string; order: number; github: string | null; body: ReactNode; key: string }

// The block's history, as the record tells it: every claim on the
// block (who claimed it, and how that claim ended), and every
// recorded judging of it (who judged, in which way, and whether the
// reading cleared the block). One timeline, oldest first, across the
// full width of the page. The generator builds both histories from
// the claim issues and the registry's verification records; a block
// with neither shows a plain empty line.
export default function BlockActivity({ id, extra = [], heading }: { id: string; extra?: ActivityEvent[]; heading?: string }) {
  const { lang } = useLanguage();
  const t = dict[lang].block;
  const live = useSiteData();
  const claims = live.claimHistory[id] ?? [];
  const judgings = live.judgingHistory[id] ?? [];
  const fmtDate = (d: string) => displayDate(d, lang === "fr" ? "fr-CA" : "en-US", { year: "numeric", month: "long", day: "numeric" });
  const events: ActivityEvent[] = [];
  for (const cl of claims) {
    const name = "@" + cl.claimant;
    events.push({
      date: cl.opened, order: 0, github: cl.claimant, key: `claim-${cl.issue}-opened`,
      body: (<>{fill(t.actClaimed, { name })}{" · "}<a href={`${REPO}/issues/${cl.issue}`}>{fill(t.actClaimLink, { n: cl.issue })}</a></>),
    });
    if (cl.capReleasedOn) {
      events.push({
        date: cl.capReleasedOn, order: 1, github: cl.claimant, key: `claim-${cl.issue}-cap`,
        body: fill(t.actCap, { name, n: cl.issue }),
      });
    }
    if (cl.closed) {
      const reason = cl.reason ? <span className="activity-reason">{" "}{cl.reason}</span> : null;
      if (cl.state === "completed") {
        events.push({
          date: cl.closed, order: 2, github: cl.claimant, key: `claim-${cl.issue}-done`,
          body: (<>{fill(t.actCompleted, { name })}{cl.pr ? <>{" · "}<a href={`${REPO}/pull/${cl.pr}`}>{fill(t.actPrLink, { n: cl.pr })}</a></> : null}</>),
        });
      } else if (cl.state === "released" && !cl.capReleasedOn) {
        events.push({ date: cl.closed, order: 2, github: cl.claimant, key: `claim-${cl.issue}-released`, body: (<>{fill(t.actReleased, { name })}{reason}</>) });
      } else if (cl.state === "duplicate") {
        events.push({ date: cl.closed, order: 2, github: cl.claimant, key: `claim-${cl.issue}-duplicate`, body: (<>{fill(t.actDuplicate, { name })}{reason}</>) });
      } else if (cl.state === "closed") {
        events.push({ date: cl.closed, order: 2, github: cl.claimant, key: `claim-${cl.issue}-closed`, body: (<>{fill(t.actClosed, { name })}{reason}</>) });
      }
    }
  }
  judgings.forEach((j, i) => {
    const named = j.judge ? "@" + j.judge : null;
    const text = j.kind === "cross-family"
      ? (named ? fill(t.actJudgedCross, { name: named }) : t.actJudgedCrossAnon)
      : (named ? fill(t.actJudgedSecond, { name: named }) : t.actJudgedSecondAnon);
    events.push({
      date: j.date, order: 1, github: j.judge, key: `judge-${i}`,
      body: (<>{text}{j.pr ? <>{" · "}<a href={`${REPO}/pull/${j.pr}`}>{fill(t.actPrLink, { n: j.pr })}</a></> : null}{j.cleared ? <span className="activity-reason">{" "}{t.actCleared}</span> : null}</>),
    });
  });
  events.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : a.order - b.order));
  events.push(...extra);
  return (
    <section className="block"><p className="kicker">{t.activityKicker}</p><h2>{heading ?? t.activityH2}</h2>
      {events.length > 0 ? (
        <ul className="activity-timeline">
          {events.map(ev => (
            <li className="activity-row" key={ev.key}>
              <span className="activity-date">{ev.label ?? fmtDate(ev.date)}</span>
              <span className="activity-main">
                {ev.github
                  ? <img src={`https://github.com/${ev.github}.png?size=64`} alt={`@${ev.github}`} width={30} height={30} loading="lazy" />
                  : <span className="activity-blank" aria-hidden="true" />}
                <span className="activity-text">{ev.body}</span>
              </span>
            </li>
          ))}
        </ul>
      ) : (<p className="sub" style={{ marginTop: 16 }}>{t.activityEmpty}</p>)}
    </section>
  );
}
