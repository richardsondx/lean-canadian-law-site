"use client";
import Link from "next/link";
import CopyBox from "@/components/CopyBox";
import { useLanguage } from "@/components/LanguageProvider";
import { blocks, contributionTypes, siteConfig, statusClass } from "@/lib/data";
import { useSiteData } from "@/lib/site-data";
import { statementHash } from "@/lib/claims";
import { dict, fill, blockTitle, actLabel, contributionTypesFr } from "@/lib/i18n";
import HolderLink from "@/components/HolderLink";
import AgentCopy from "@/components/AgentCopy";
import JudgeQueue from "@/components/JudgeQueue";
import ReviewQueue from "@/components/ReviewQueue";
export default function ContributeView() {
  const { lang } = useLanguage();
  const t = dict[lang].contribute;
  const c = dict[lang].common;
  const fmtDate = (d: string) => new Date(d + "T12:00:00").toLocaleDateString(lang === "fr" ? "fr-CA" : "en-US", { year: "numeric", month: "short", day: "numeric" });
  const types = lang === "fr" ? contributionTypesFr : contributionTypes;
  const liveSubs = useSiteData().submissions;
  const blockClaimWaiting = (id: string) => liveSubs.claims.find(cl => cl.block === id) ?? null;
  const blockPrsWaiting = (id: string) => liveSubs.open.filter(pr => pr.block === id);
  return (<div className="wrap">
    <div className="hero"><p className="eyebrow">{t.eyebrow}</p><h1>{t.h1}</h1>
    <p className="lead">{t.lead}</p>
    <CopyBox text={`Read ${siteConfig.domain}/join.txt and follow it.`} />
    <p className="sub" style={{marginTop:16}}><Link href="/join">{t.joinLink}</Link></p></div>
    <section className="block"><p className="kicker">{t.allKicker}</p><h2>{fill(t.allH2, { n: blocks.length })}</h2>
      <table><thead><tr><th>{t.thBlock}</th><th>{t.thAct}</th><th>{t.thStatus}</th><th>{t.thHolder}</th><th>{t.thBrief}</th></tr></thead>
      <tbody>{blocks.map(b => (<tr key={b.id}><td data-label={t.thBlock}><Link href={`/b/${b.id}`}>{blockTitle(b.id, b.title, lang)}</Link><br/><span className="muted">{b.id} · {statementHash(b.id, b.scope)}</span></td><td data-label={t.thAct}>{actLabel(b.act, lang)}</td><td data-label={t.thStatus}>{(b.status === "unclaimed" && blockClaimWaiting(b.id)) ? <span className="status progress">{t.claimWaiting}</span> : <span className={`status ${statusClass(b.status)}`}>{c.blockStatus[b.status] ?? b.status}</span>}</td><td data-label={t.thHolder}>{(b.status === "unclaimed" && blockClaimWaiting(b.id) && !b.holder) ? null : <HolderLink holder={b.holder} avatar />}{(b.status === "claimed" || b.status === "in-review") ? (<><br/><span className="muted">{b.claimedOn ? `${t.claimedLabel} ${fmtDate(b.claimedOn)} · ` : ""}{t.lastActivityLabel} {fmtDate(b.updated)}</span></>) : null}{(() => { const cw = b.status === "unclaimed" ? blockClaimWaiting(b.id) : null; const prs = blockPrsWaiting(b.id); return (<>{cw ? (<><br/><span className="muted">@{cw.author} · <a href={cw.url}>{fill(t.claimWaitingLine, { n: cw.number, date: fmtDate(cw.createdAt) })}</a></span></>) : null}{prs.map(pr => (<span key={pr.number}><br/><span className="muted"><a href={pr.url}>{fill(t.prWaitingLine, { n: pr.number })}</a>{pr.stewardReviewed ? (lang === "fr" ? " · Steward a regardé" : " · Steward reviewed") : ""}</span></span>))}</>); })()}</td><td data-label={t.thBrief}><AgentCopy blockId={b.id} /><a className="agent-txt-link" href={`/b/${b.id}/agent.txt`}>agent.txt</a></td></tr>))}</tbody></table>
    </section>
    <JudgeQueue />
    <ReviewQueue />
    <section className="block discreet"><p className="kicker">{t.findingsKicker}</p><h3>{t.findingsH2}</h3>
      <p className="sub">{t.findingsText}</p>
      <p className="sub" style={{marginBottom:0}}><Link href="/report">{t.findingsLink}</Link> · <Link href="/findings">{t.findingsBoardLink}</Link></p>
    </section>
    <section className="block discreet"><p className="kicker">{t.leaseKicker}</p><h3>{t.leaseH2}</h3>
      <ol className="steps compact">
        {t.leaseSteps.map((s, i) => <li key={i}>{s}</li>)}
      </ol>
      <p className="sub" style={{marginBottom:0}}>{t.leaseSub}</p>
    </section>
    <section className="block discreet"><p className="kicker">{t.typesKicker}</p><h3>{t.typesH2}</h3>
      <p className="sub">{t.typesSub}</p>
      <div className="grid c2">{types.map(x => (<div className="card" key={x.name}><h3>{x.name}</h3><p>{x.detail}</p></div>))}</div>
    </section>
  </div>);
}
