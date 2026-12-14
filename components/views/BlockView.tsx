"use client";
import files from "@/data/rule-files.json";
import Link from "next/link";
import { useLanguage } from "@/components/LanguageProvider";
import { blocks as bakedBlocks, statusClass, rulesCount, verificationLines, profileExists, mergeBlockContributors, siteConfig } from "@/lib/data";
import { useSiteData, displayStatus, pictureStage, liftClaimFor, liftRecordFor } from "@/lib/site-data";
import { statementHash, leaseState } from "@/lib/claims";
import { dict, fill, blockTitle, actLabel } from "@/lib/i18n";
import HolderLink from "@/components/HolderLink";
import ReleaseClaim from "@/components/ReleaseClaim";
import PrBadge from "@/components/PrBadge";
import BlockActivity from "@/components/BlockActivity";
export default function BlockView({ id }: { id: string }) {
  const { lang } = useLanguage();
  const t = dict[lang].block;
  const c = dict[lang].common;
  // Status, holder, checks and contributors all come from the live
  // site-data JSON, the same source the home page cards read. The
  // baked entry is only the starting point before the JSON arrives.
  const live = useSiteData();
  const blocks = live.blocks;
  const b = blocks.find(x => x.id === id) ?? bakedBlocks.find(x => x.id === id)!;
  const claimWaiting = live.submissions.claims.find(cl => cl.block === b.id) ?? null;
  let claimText: string;
  if (b.status === "done") claimText = t.claimDone;
  else if (b.status === "claimed" || b.status === "in-review" || claimWaiting) claimText = t.claimHeldPrefix + t.reasonOpenIssue;
  else if (leaseState(b, "2026-12-09") === "active") claimText = t.claimHeldPrefix + t.reasonActiveLease;
  else claimText = t.claimFree;
  const title = blockTitle(b.id, b.title, lang);
  const heldClaim = claimWaiting ?? null;
  const releaseText = (heldClaim || b.status === "claimed" || b.status === "in-review")
    ? (heldClaim?.url
      ? fill(t.releasePrompt, { name: `${title} (${b.id})`, url: heldClaim.url })
      : fill(t.releasePromptNoUrl, { name: `${title} (${b.id})`, page: `https://law.nshipyard.com/b/${b.id}` }))
    : null;
  const isDone = b.status === "done";
  const count = live.rulesByBlock[b.id] ?? rulesCount(b);
  const buildsOn = isDone ? blocks.filter(x => x.id !== b.id && (x.notes + " " + x.scope).includes(b.id)) : [];
  const deps = (b.dependsOn ?? []).flatMap(id => { const x = blocks.find(y => y.id === id); return x ? [x] : []; });
  const neededBy = blocks.filter(x => x.id !== b.id && (x.dependsOn ?? []).includes(b.id));
  const contributors = mergeBlockContributors(b, live.contributorsByBlock[b.id] ?? []);
  const liftStage = isDone ? pictureStage(live.federalPicture, b.id) : "prose-encoded";
  const liftClaim = isDone && liftStage === "prose-encoded" ? liftClaimFor(live.federalPicture, b.id) : null;
  const liftRec = isDone ? liftRecordFor(live.federalPicture, b.id) : null;
  // The lifter belongs on this block's people list, with the lifter
  // role, the same way the lift cards name them. A lift claimant who
  // is not otherwise recorded joins as the claimant.
  if (liftRec?.lifter) {
    const ex = contributors.find(p => p.github === liftRec.lifter);
    if (ex) { if (!ex.role) ex.role = "lifter"; }
    else contributors.push({ github: liftRec.lifter, role: "lifter", credit: null, avatar: `https://github.com/${liftRec.lifter}.png?size=64` });
  }
  if (liftClaim && !contributors.some(p => p.github === liftClaim.claimant)) {
    contributors.push({ github: liftClaim.claimant, role: "claimant", credit: null, avatar: `https://github.com/${liftClaim.claimant}.png?size=64` });
  }
  const pageUrl = `https://${siteConfig.domain}/b/${b.id}`;
  const liftIssueUrl = liftClaim?.issue ? `https://github.com/richardsondx/lean-canadian-law/issues/${liftClaim.issue}` : pageUrl;
  // This block's open pull requests that are ready for review. Drafts
  // stay off the list: they cannot be merged yet, and the submissions
  // page keeps the full record.
  const relatedPrs = live.submissions.open.filter(p => p.block === b.id && !p.draft);
  const verifs = isDone ? verificationLines(b) : [];
  const fmtDate = (d: string) => new Date(d + "T12:00:00").toLocaleDateString(lang === "fr" ? "fr-CA" : "en-US", { year: "numeric", month: "long", day: "numeric" });
  return (<div className="wrap">
    <div className="hero hero-block"><p className="eyebrow eyebrow-row"><span>{fill(t.eyebrow, { id: b.id })}</span><span className={`status ${statusClass(displayStatus(b, live.claimsByBlock))}`}>{c.blockStatus[displayStatus(b, live.claimsByBlock)] ?? displayStatus(b, live.claimsByBlock)}</span></p><h1>{title}</h1>
    <p className="lead">{actLabel(b.act, lang)}. {b.scope}</p>
    {isDone && files.includes(id) && <div className="cta-row"><Link className="btn" href={"/library/?block="+id}>{lang==="fr"?"Ouvrir dans la bibliothèque interactive":"Open in Interactive Library"} →</Link></div>}
    {b.status === "unclaimed" && !claimWaiting && <p className="civic-line">{t.civicOpen}</p>}
    {releaseText && <ReleaseClaim text={releaseText} />}
</div>
    <section className="block"><p className="kicker">{t.tasksKicker}</p><h2>{t.tasksH2}</h2>
      {isDone ? (<>
        <Link href={`/b/${b.id}/judge`} className="task-row">
          <span className="task-row-main"><span className="action-layer">{t.judgeLayer}</span><span className="task-row-what">{t.judgeWhat}</span></span>
          <span className="task-row-side">{t.rowJudgeNote} →</span>
        </Link>
        <Link href={`/b/${b.id}/lift`} className="task-row">
          <span className="task-row-main"><span className="action-layer">{t.liftLayer}</span><span className="task-row-what">{t.liftWhat}</span></span>
          <span className="task-row-side">{liftStage !== "prose-encoded" ? t.rowLiftDone : liftClaim ? fill(t.rowLiftClaimed, { name: "@" + liftClaim.claimant }) : t.rowLiftOpen} →</span>
        </Link>
      </>) : (
        <Link href={`/b/${b.id}/write`} className="task-row">
          <span className="task-row-main"><span className="action-layer">{t.writeLayer}</span><span className="task-row-what">{t.writeWhat}</span></span>
          <span className="task-row-side">{b.status === "unclaimed" && !claimWaiting ? t.rowWriteOpen : claimText} →</span>
        </Link>
      )}
      {isDone && liftStage !== "prose-encoded" && liftRec?.lifter && (
        <p className="claimed-row" style={{ marginTop: 16 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`https://github.com/${liftRec.lifter}.png?size=64`} width={30} height={30} alt={`@${liftRec.lifter}`} />
          <span>{fill(t.liftedByLine, { name: "@" + liftRec.lifter })}</span>
          {liftRec.liftPr ? <PrBadge n={liftRec.liftPr} /> : null}
        </p>
      )}
      {isDone && liftClaim && <ReleaseClaim text={liftClaim.issue
        ? fill(t.releasePrompt, { name: `${title}${t.liftNameSuffix} (${b.id})`, url: liftIssueUrl })
        : fill(t.releasePromptNoUrl, { name: `${title}${t.liftNameSuffix} (${b.id})`, page: `https://law.nshipyard.com/b/${b.id}/lift` })} />}
      {isDone && (<ul className="now-list">
        <li><strong>{t.nowWrittenLead}</strong>{" "}{count !== null
          ? fill(t.nowWritten, { count, act: actLabel(b.act, lang), scope: b.scope })
          : fill(t.nowWrittenNoCount, { act: actLabel(b.act, lang) })}</li>
        {buildsOn.length > 0 && (<li><strong>{t.nowBuildsLead}</strong>{" "}{t.nowBuilds}
          <p className="builds">{buildsOn.map((x, i) => (<span key={x.id}>{i > 0 ? " · " : ""}<Link href={`/b/${x.id}`}>{blockTitle(x.id, x.title, lang)}</Link></span>))}</p></li>)}
      </ul>)}
    </section>

    <section className="block"><div className="grid c3">
      <div className="card"><div className="stat-label">{t.status}</div><p style={{marginTop:8}}><span className={`status ${statusClass(displayStatus(b, live.claimsByBlock))}`}>{c.blockStatus[displayStatus(b, live.claimsByBlock)] ?? displayStatus(b, live.claimsByBlock)}</span></p></div>
      <div className="card"><div className="stat-label">{t.holder}</div><h3 style={{marginTop:8}}><HolderLink holder={b.holder} avatar /></h3><p>{t.claimedOn}{b.claimedOn ? fmtDate(b.claimedOn) : c.notRecorded}. {b.landedOn ? <>{t.landedOn}{fmtDate(b.landedOn)}.</> : <>{t.leaseState}{t.lease[leaseState(b, "2026-12-09")]}.</>}</p></div>
      <div className="card"><div className="stat-label">{t.hash}</div><h3 style={{marginTop:8}}>{statementHash(b.id, b.scope)}</h3><p>{t.hashNote}</p></div>
      <div className="card"><div className="stat-label">{t.claimState}</div><p style={{marginTop:8}}>{claimText}{(claimWaiting?.pr ?? live.prsByBlock?.[b.id]) ? <>{" "}<PrBadge n={(claimWaiting?.pr ?? live.prsByBlock?.[b.id]) as number} /></> : null}</p></div>
      <div className="card"><div className="stat-label">{t.verifs}</div><div className="stat-num">{b.verifications?.length || 0}</div><p>{t.verifsNote}</p></div>
    </div>
    <p className="sub" style={{marginTop:24}}>{t.registryNote}{b.notes}</p></section>
    {deps.length > 0 && (<section className="block"><p className="kicker">{t.dependsKicker}</p><h2>{t.dependsH2}</h2>
      <p className="sub">{t.dependsSub}</p>
      <div className="grid c3" style={{marginTop:16}}>
        {deps.map(x => (<div className="card" key={x.id}><h3><Link href={`/b/${x.id}`}>{blockTitle(x.id, x.title, lang)}</Link></h3><p style={{marginTop:8}}><span className={`status ${statusClass(displayStatus(x, live.claimsByBlock))}`}>{c.blockStatus[displayStatus(x, live.claimsByBlock)] ?? displayStatus(x, live.claimsByBlock)}</span></p><p className="sub" style={{marginTop:8}}>{actLabel(x.act, lang)}</p></div>))}
      </div>
    </section>)}
    {neededBy.length > 0 && (<section className="block"><p className="kicker">{t.neededKicker}</p><h2>{t.neededH2}</h2>
      <p className="sub">{t.neededSub}</p>
      <div className="grid c3" style={{marginTop:16}}>
        {neededBy.map(x => (<div className="card" key={x.id}><h3><Link href={`/b/${x.id}`}>{blockTitle(x.id, x.title, lang)}</Link></h3><p style={{marginTop:8}}><span className={`status ${statusClass(displayStatus(x, live.claimsByBlock))}`}>{c.blockStatus[displayStatus(x, live.claimsByBlock)] ?? displayStatus(x, live.claimsByBlock)}</span></p><p className="sub" style={{marginTop:8}}>{actLabel(x.act, lang)}</p></div>))}
      </div>
    </section>)}
    {contributors.length > 0 && (<section className="block"><p className="kicker">{t.contributorsKicker}</p><h2>{t.contributorsH2}</h2>
      <ul className="contributor-list">
        {contributors.map(p => (
          <li key={p.github}>
            <div className="contributor-row">
              <span className="contributor-cell">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img className="avatar" src={p.avatar} alt={`@${p.github}`} width={34} height={34} loading="lazy" />
                <Link href={`/a/${p.github}`}>@{p.github}</Link>
              </span>
              {p.role && <span className="status">{t.roles[p.role]}</span>}
            </div>
            {p.credit && <p className="credit">{lang === "fr" ? p.credit.fr : p.credit.en}</p>}
          </li>
        ))}
      </ul>
    </section>)}
    <BlockActivity id={b.id} />
    <section className="block"><p className="kicker">{t.relatedKicker}</p><h2>{t.relatedH2}</h2>
      <p className="sub">{t.relatedSub}</p>
      {relatedPrs.length > 0 ? (<ul className="now-list" style={{marginTop:16}}>
        {relatedPrs.map(p => (<li key={p.number}><a href={p.url}>#{p.number}</a>{" "}{p.title}{" "}<span className="muted"><Link href={`/a/${p.author}`}>@{p.author}</Link></span></li>))}
      </ul>) : (<p className="sub" style={{marginTop:16}}>{t.relatedEmpty}</p>)}
    </section>
    <section className="block"><p className="kicker">{t.checksKicker}</p><h2>{t.checksH2}</h2>
      <ol className="steps">
        {t.checks.map((s, i) => <li key={i}>{s}</li>)}
      </ol>
      <p className="sub">{t.evidence}</p>
    </section>
    <p className="sub" style={{marginTop:24}}><Link href="/contribute">{t.backDesk}</Link> · <Link href="/report">{t.reportFlaw}</Link></p>
  </div>);
}
