"use client";
import { useState } from "react";
import Link from "next/link";
import BlockActivity from "@/components/BlockActivity";
import CopyBox from "@/components/CopyBox";
import PersonLine from "@/components/PersonLine";
import PrBadge from "@/components/PrBadge";
import ReleaseClaim from "@/components/ReleaseClaim";
import { useLanguage } from "@/components/LanguageProvider";
import { blocks as bakedBlocks, siteConfig, statusClass } from "@/lib/data";
import { useSiteData, pictureStage, liftClaimFor, liftRecordFor, displayStatus } from "@/lib/site-data";
import { leaseState } from "@/lib/claims";
import { blockBrief, liftBrief } from "@/lib/briefs";
import { dict, fill, blockTitle, actLabel } from "@/lib/i18n";

// One task per page: a block's Judge page, Lift page, or Write page
// shows only that task. Layer and task name, what the work is, claim
// needed or not, points, the task's own status, and its own copy box
// pointing at its own brief. A claimed lift names the claimant and
// offers no new claim copy.
export default function TaskView({ id, task }: { id: string; task: "lift" | "judge" | "write" }) {
  const [showPrompt, setShowPrompt] = useState(false);
  const { lang } = useLanguage();
  const t = dict[lang].block;
  const c = dict[lang].common;
  const dh = dict[lang].home;
  const live = useSiteData();
  const blocks = live.blocks;
  const b = blocks.find(x => x.id === id) ?? bakedBlocks.find(x => x.id === id)!;
  const title = blockTitle(b.id, b.title, lang);
  const liftStage = pictureStage(live.federalPicture, b.id);
  const liftClaim = liftStage === "prose-encoded" ? liftClaimFor(live.federalPicture, b.id) : null;
  const liftRec = liftStage !== "prose-encoded" ? liftRecordFor(live.federalPicture, b.id) : null;
  const claimWaiting = live.submissions.claims.find(cl => cl.block === b.id) ?? null;
  let claimText: string;
  if (b.status === "claimed" || b.status === "in-review" || claimWaiting) claimText = t.claimHeldPrefix + t.reasonOpenIssue;
  else if (leaseState(b, "2026-12-09") === "active") claimText = t.claimHeldPrefix + t.reasonActiveLease;
  else claimText = t.claimFree;

  const layer = task === "lift" ? t.liftLayer : task === "judge" ? t.judgeLayer : t.writeLayer;
  const what = task === "lift" ? t.liftWhat : task === "judge" ? t.judgeWhat : t.writeWhat;
  const claimLine = task === "lift" ? fill(t.liftClaim, { id: b.id }) : task === "judge" ? t.judgeClaim : t.writeClaim;
  const produces = task === "lift" ? t.liftProduces : task === "judge" ? t.judgeProduces : t.writeProduces;
  const points = task === "lift" ? t.pointsLift : task === "judge" ? t.pointsJudge : t.pointsWrite;
  const briefUrl = task === "lift" ? `${siteConfig.domain}/b/${b.id}/lift.txt` : `${siteConfig.domain}/b/${b.id}/agent.txt`;
  const briefText = task === "lift" ? liftBrief(b) : blockBrief(b);
  const offerCopy = task !== "lift" || (liftStage === "prose-encoded" && !liftClaim);
  const isDone = b.status === "done";
  const notOpen = (task === "lift" || task === "judge") && !isDone;
  const writeDone = task === "write" && isDone;
  const dispStatus = displayStatus(b, live.claimsByBlock);

  return (<div className="wrap">
    <div className="hero hero-block">
      <p className="eyebrow">{fill(t.eyebrow, { id: b.id })} · {layer}</p>
      <h1>{title}</h1>
      <p className="lead">{actLabel(b.act, lang)}. {b.scope}</p>
      {task === "lift" && liftClaim && <p className="task-claimed-pill"><span className="status progress">{t.claimedPill}</span></p>}
    </div>
    {notOpen || writeDone ? (<>
    <section className="block block-actions">
      <div className="action-card">
        <p className="action-layer">{layer}</p>
        <p className="action-what">{what}</p>
        <p className="action-meta">{notOpen ? t.notOpenLine : t.claimDone}</p>
        <p className="action-meta"><span className={`status ${statusClass(dispStatus)}`}>{c.blockStatus[dispStatus] ?? dispStatus}</span></p>
        <p className="action-meta"><Link href={notOpen ? `/b/${b.id}/write` : `/b/${b.id}/judge`}>{notOpen ? t.notOpenLink : t.writeDoneLink}</Link></p>
      </div>
    </section>
    <BlockActivity id={b.id} />
    <section className="block">
      <p className="sub"><Link href={`/b/${b.id}`}>{t.backToBlock}</Link> · <Link href="/contribute">{t.backDesk}</Link> · <Link href="/report">{t.reportFlaw}</Link></p>
    </section>
    </>) : (<>
    <section className="block block-actions">
      <div className="action-card">
        <p className="action-layer">{layer}</p>
        <p className="action-what">{what}</p>
        {task === "lift" && liftStage !== "prose-encoded"
          ? (<>
            {liftRec?.lifter && <p className="claimed-row"><PersonLine github={liftRec.lifter} role={dh.cardRoles.lifter} />{liftRec.liftPr ? <PrBadge n={liftRec.liftPr} /> : null}</p>}
            <p className="action-meta">{t.nowLifted}</p>
          </>)
          : task === "lift" && liftClaim
            ? (<>
              <p className="claimed-row">
                <img src={`https://github.com/${liftClaim.claimant}.png?size=64`} width={34} height={34} alt="" />
                <strong>{fill(t.claimedBy, { name: "@" + liftClaim.claimant })}</strong>
                {liftClaim.issue !== null && <a href={`https://github.com/richardsondx/lean-canadian-law/issues/${liftClaim.issue}`}>#{liftClaim.issue}</a>}
                <span className="status progress">{t.claimedPill}</span>
              </p>
              <p className="action-meta">{t.liftTakenLine}{" "}<Link href="/#layer3">{t.liftOpenList}</Link></p>
              <button type="button" className="reveal-toggle" onClick={() => setShowPrompt(v => !v)}>{showPrompt ? "▾" : "▸"}{" "}{t.revealShowPrompt}</button>
              {showPrompt && (<>
                <CopyBox label={t.actionPrompt} text={`Read ${briefUrl} and follow it.`} />
                <p className="action-meta">{t.claimCheckLine}</p>
              </>)}
              <ReleaseClaim text={liftClaim.issue !== null
                ? fill(t.releasePrompt, { name: `${title} (${b.id})`, url: `https://github.com/richardsondx/lean-canadian-law/issues/${liftClaim.issue}` })
                : fill(t.releasePromptNoUrl, { name: `${title} (${b.id})`, page: `https://law.nshipyard.com/b/${b.id}/lift` })} />
            </>)
            : (<>
              <p className="action-meta"><strong>{claimLine}</strong>{" "}{produces}</p>
              <p className="action-meta">{points}</p>
              {task === "write" && <p className="action-meta">{claimText}</p>}
            </>)}
        {offerCopy && <CopyBox label={t.actionPrompt} text={`Read ${briefUrl} and follow it.`} />}
      </div>
    </section>
    <BlockActivity id={b.id} />
    <section className="block"><p className="kicker">{t.briefKicker}</p><h2>{t.briefFullH2}</h2>
      <pre className="brief">{briefText}</pre>
      <p className="sub" style={{ marginTop: 24 }}><Link href={`/b/${b.id}`}>{t.backToBlock}</Link> · <Link href="/contribute">{t.backDesk}</Link> · <Link href="/report">{t.reportFlaw}</Link></p>
    </section>
    </>)}
  </div>);
}
