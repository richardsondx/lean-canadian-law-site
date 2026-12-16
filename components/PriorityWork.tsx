"use client";
import { displayDate } from "@/lib/toronto.mjs";
import Link from "next/link";
import { useLanguage } from "@/components/LanguageProvider";
import { derivePriority, type PriorityItem } from "@/lib/priority";
import { useSiteData } from "@/lib/site-data";
import { dict, fill, blockTitle } from "@/lib/i18n";
import AgentCopy from "@/components/AgentCopy";

// Start here: the work that matters most, derived from the site's data
// by lib/priority.ts in a fixed order (named challenge, longest-waiting
// judgement, milestone blocks, a finding awaiting validation). Each row
// carries the copy widget for that item's own agent brief, so a visitor
// can put their agent on the first item in one copy.
export default function PriorityWork() {
  const { lang } = useLanguage();
  const t = dict[lang].home;
  const live = useSiteData();
  const priorityItems = derivePriority(live.blocks, live.judgeQueue, { findings: live.findings, challenge: live.challenge, claimsByBlock: live.claimsByBlock });
  const fmtDate = (d: string) => displayDate(d, lang === "fr" ? "fr-CA" : "en-US", { year: "numeric", month: "long", day: "numeric" });
  const title = (item: PriorityItem) => {
    if (item.kind === "finding") return lang === "fr" ? item.claim?.fr ?? item.id : item.claim?.en ?? item.id;
    if (item.blockTitleId) return blockTitle(item.blockTitleId, item.blockTitleText ?? item.blockTitleId, lang);
    return item.blockTitleText ?? item.id;
  };
  const why = (item: PriorityItem) => {
    switch (item.kind) {
      case "challenge": return fill(t.priorityWhyChallenge, { sponsor: item.sponsor ?? "" });
      case "judgement": return item.sinceDate ? fill(t.priorityWhyJudgement, { date: fmtDate(item.sinceDate) }) : t.priorityWhyJudgementNoDate;
      case "block": return t.priorityWhyBlock;
      case "finding": return item.sampleSize ? fill(t.priorityWhyFinding, { n: item.sampleSize }) : t.priorityWhyFindingNoSample;
    }
  };
  return (
    <section className="block discreet">
      <p className="kicker">{t.priorityKicker}</p>
      <h3>{t.priorityH2}</h3>
      <p className="sub">{t.priorityIntro}</p>
      {priorityItems.length ? (
        <div className="priority-list">
          {priorityItems.map(item => (
            <div className="priority-row" key={`${item.kind}-${item.id}`}>
              <div className="priority-main">
                <p className="priority-kind">{t.priorityKind[item.kind]}</p>
                <p className="priority-title"><Link href={item.href}>{title(item)}</Link></p>
                <p className="priority-why">{why(item)}</p>
              </div>
              <AgentCopy {...item.agent} />
            </div>
          ))}
        </div>
      ) : (
        <div className="card"><p style={{ margin: 0 }}>{t.priorityEmpty}</p></div>
      )}
    </section>
  );
}
