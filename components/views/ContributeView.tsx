"use client";
import Meaning from "../Meaning";
import { displayDate } from "@/lib/toronto.mjs";
import { useEffect, useState } from "react";
import { LawHistory } from "../LawHistory";
import { Intro, Progress, useCivic } from "../Civic";
import { DetailsBoard } from "./HomeView";
import Link from "next/link";
import CopyBox from "@/components/CopyBox";
import { useLanguage } from "@/components/LanguageProvider";
import {
  auditCorrections,
  fixedFindings,
  contributionTypes,
  siteConfig,
  statusClass,
  LIFT_TRACK_OPEN,
} from "@/lib/data";
import { useSiteData } from "@/lib/site-data";
import { statementHash } from "@/lib/claims";
import {
  dict,
  fill,
  blockTitle,
  actLabel,
  contributionTypesFr,
} from "@/lib/i18n";
import HolderLink from "@/components/HolderLink";
import AgentCopy from "@/components/AgentCopy";
import JudgeQueue from "@/components/JudgeQueue";
import ReviewQueue from "@/components/ReviewQueue";
export default function ContributeView() {
  const { lang } = useLanguage();
  useEffect(() => {
    function revealCorrection() {
      const event = auditCorrections.find(e => "#" + e.id === location.hash);
      if (!event) return;
      const entry = document.getElementById(event.id);
      if (entry instanceof HTMLDetailsElement) {
        entry.open = true;
        entry.scrollIntoView({ behavior: "instant" });
      }
    }
    revealCorrection();
    window.addEventListener("hashchange", revealCorrection);
    return () => window.removeEventListener("hashchange", revealCorrection);
  }, []);
  const { tr } = useCivic();
  const t = dict[lang].contribute;
  const j = dict[lang].join;
  const c = dict[lang].common;
  const fmtDate = (d: string) =>
    displayDate(d,
      lang === "fr" ? "fr-CA" : "en-US",
      { year: "numeric", month: "short", day: "numeric" },
    );
  const types = lang === "fr" ? contributionTypesFr : contributionTypes;
  const { submissions: liveSubs, findings } = useSiteData();
  const corrections = [
    ...auditCorrections,
    ...fixedFindings(findings).map(finding => ({
      id: finding.id,
      date: finding.fixDate!,
      title: finding.claim,
      finding,
    })),
  ].sort((a, b) => b.date.localeCompare(a.date));
  const blocks = useSiteData().blocks;
  const blockClaimWaiting = (id: string) =>
    liveSubs.claims.find((cl) => cl.block === id) ?? null;
  // Only pull requests that are ready for review show here: a draft
  // is still being prepared by its author and cannot be merged, so it
  // stays off this list until the author marks it ready.
  const blockPrsWaiting = (id: string) =>
    liveSubs.open.filter((pr) => (pr.block === id || pr.number === blockClaimWaiting(id)?.pr) && !pr.draft);
  return (
    <div className="wrap">
      <Intro
        tag={t.eyebrow}
        title={tr(
          "Help finish Canada’s computable law library",
          "Contribuez à la bibliothèque de droit canadien",
        )}
        description={t.lead}
      />
      <section id="agent" className="agentStart" aria-labelledby="agentTitle">
        <div>
          <h2 id="agentTitle">{tr("Connect your agent", "Connecter votre agent")}</h2>
          <p>{tr("Copy this line and paste it into your coding agent’s chat to get started.", "Copiez cette ligne et collez-la dans la conversation avec votre agent de programmation pour commencer.")}</p>
        </div>
        <CopyBox text={`Read ${siteConfig.domain}/join.txt and follow it.`} />
        <div className="checkInvite">
          <strong>{tr("Your agent can also help review completed tasks.", "Votre agent peut aussi aider à vérifier les tâches terminées.")}</strong>
          <Link className="btn" href="/checks/">{tr("Find a block to check", "Choisir un bloc à vérifier")} →</Link>
        </div>
      </section>
      <div className="choices">
        <a href="#steps">{j.stepsH2}</a>
        <a href="#federal-map">{tr("Rule blocks", "Blocs de règles")}</a>
        <Link href="/contributors">{tr("Leaderboard", "Classement")}</Link>
        <Link href="/jurisdictions">
          {tr("Provincial progress", "Progrès des provinces")}
        </Link>
        <Link href="/report">
          {tr("Report an issue", "Signaler un problème")}
        </Link>
        <a href="#project-corrections">{tr("Project corrections", "Corrections du projet")}</a>
      </div>
      <LayerPicker />
      <section className="block" id="steps">
        <h2>{j.stepsH2}</h2>
        <ol className="steps">
          {j.steps.map((s, i) => (
            <li key={i}>{s}</li>
          ))}
        </ol>
        <details className="claimGuide">
          <summary>{t.leaseH2}</summary>
          <ul className="plain">
            {t.leaseSteps.map((s) => <li key={s}>{s}</li>)}
          </ul>
          <a href={siteConfig.repo+"/issues?q=is%3Aissue+is%3Aopen+Claim%3A+in%3Atitle"}>{tr("Check open claims on GitHub","Voir les réservations sur GitHub")} ↗</a>
        </details>
      </section>
      <section className="block discreet" id="project-corrections">
        <h3>{tr("Corrections to our work", "Corrections apportées à nos travaux")}</h3>
        <p className="sub">
          {tr("Published corrections and merged fixes.", "Corrections publiées et correctifs intégrés.")}{" "}
          <Link href="/findings/">{tr("See reported findings", "Voir les signalements")} →</Link>
        </p>
        {corrections.map(event => (
          <details key={event.id} id={event.id} className="lawHistory auditCorrection">
            <summary>{event.date} · {event.title[lang]}</summary>
            {"finding" in event ? (
              <p>
                {event.finding.repo} · @{event.finding.fixedBy} ·{" "}
                <a href={event.finding.issueUrl ?? "/findings/"}>{tr("Report", "Signalement")} ↗</a>
                {event.finding.fixUrl && <> · <a href={event.finding.fixUrl}>{tr("Merged fix", "Correctif intégré")} ↗</a></>}
              </p>
            ) : (
              <>
                <p>{event.body[lang]}</p>
                <LawHistory code={event.code} evidenceOnly />
              </>
            )}
          </details>
        ))}
      </section>
      <DetailsBoard />
      <details>
        <summary>{t.allKicker}</summary>
        <section className="block">
          <p className="kicker">{t.allKicker}</p>
          <h2>{fill(t.allH2, { n: blocks.length })}</h2>
          <table>
            <thead>
              <tr>
                <th>{t.thBlock}</th>
                <th>{t.thAct}</th>
                <th>{t.thStatus}</th>
                <th>{t.thHolder}</th>
                <th>{t.thBrief}</th>
              </tr>
            </thead>
            <tbody>
              {blocks.map((b) => {
                const cw =
                  b.status === "unclaimed" ? blockClaimWaiting(b.id) : null;
                const prs = blockPrsWaiting(b.id);
                return (
                  <tr key={b.id}>
                    <td data-label={t.thBlock}>
                      <Link href={`/b/${b.id}`}>
                        {blockTitle(b.id, b.title, lang)}
                      </Link>
                      <br />
                      <span className="muted">
                        {b.id} · {statementHash(b.id, b.scope)}
                      </span>
                    </td>
                    <td data-label={t.thAct}>{actLabel(b.act, lang)}</td>
                    <td data-label={t.thStatus}>
                      {b.status === "unclaimed" && cw ? (
                        <span className="status progress">
                          {cw.branch || cw.pr ? c.blockStatus.claimed : t.claimWaiting}
                        </span>
                      ) : (
                        <span className={`status ${statusClass(b.status)}`}>
                          {c.blockStatus[b.status] ?? b.status}
                        </span>
                      )}
                    </td>
                    <td data-label={t.thHolder}>
                      <div className="holder-cell">
                        {b.holder ? (
                          <HolderLink holder={b.holder} avatar />
                        ) : cw ? (
                          <span
                            style={{
                              display: "inline-flex",
                              alignItems: "center",
                              gap: 10,
                            }}
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              className="avatar"
                              src={`https://github.com/${cw.author}.png?size=64`}
                              alt={`@${cw.author}`}
                              width={34}
                              height={34}
                              loading="lazy"
                            />
                            @{cw.author}
                          </span>
                        ) : (
                          <HolderLink holder={null} />
                        )}
                        {b.status === "claimed" || b.status === "in-review" ? (
                          <span className="holder-meta">
                            {b.claimedOn
                              ? `${t.claimedLabel} ${fmtDate(b.claimedOn)} · `
                              : ""}
                            {t.lastActivityLabel} {fmtDate(b.updated)}
                          </span>
                        ) : null}
                        {cw || prs.length > 0 ? (
                          <span className="holder-chips">
                            {cw ? (
                              <a
                                className="pr-chip claim"
                                href={cw.url}
                                title={fill(t.claimWaitingLine, {
                                  n: cw.number,
                                  date: fmtDate(cw.createdAt),
                                })}
                              >
                                {fill(t.claimChip, { n: cw.number })} ·{" "}
                                {fmtDate(cw.createdAt)}
                              </a>
                            ) : null}
                            {prs.map((pr) => (
                              <a
                                key={pr.number}
                                className={`pr-chip${pr.stewardReviewed ? " reviewed" : ""}`}
                                href={pr.url}
                                title={fill(t.prWaitingLine, { n: pr.number })}
                              >
                                {/* The chip names its own author: these pull requests sit in the block holder's cell, but they are the author's work, not the holder's. */}
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                  src={pr.avatar}
                                  alt={`@${pr.author}`}
                                  width={16}
                                  height={16}
                                  style={{ borderRadius: "50%" }}
                                />
                                <span className="chip-dot" />
                                {fill(t.prChip, { n: pr.number })} ·{" "}
                                {t.waitingShort} · @{pr.author}
                                {pr.stewardReviewed ? (
                                  <span title={t.reviewedShort}>
                                    {" "}
                                    · ✓ Steward
                                  </span>
                                ) : null}
                              </a>
                            ))}
                          </span>
                        ) : null}
                      </div>
                    </td>
                    <td data-label={t.thBrief}>
                      {b.status === "done" && (
                        <Link className="checkLink" href={`/b/${b.id}/judge/`}>{tr("Run a check", "Vérifier")} →</Link>
                      )}
                      <AgentCopy blockId={b.id} />
                      <a
                        className="agent-txt-link"
                        href={`/b/${b.id}/agent.txt`}
                      >
                        agent.txt
                      </a>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </section>
      </details>
      <JudgeQueue />
      <ReviewQueue />
      <section className="block">
        <p className="kicker">{j.nextKicker}</p>
        <h2>{j.nextH2}</h2>
        <ol className="steps">
          {j.nextItems.map((s, i) => (
            <li key={i}>{s}</li>
          ))}
        </ol>
      </section>
      <section className="block" id="tracks">
        <p className="kicker">{dict[lang].design.tracksKicker}</p>
        <h2>{dict[lang].design.tracksH2}</h2>
        <p className="sub">
          {LIFT_TRACK_OPEN
            ? dict[lang].design.tracksNoteOpen
            : dict[lang].design.tracksNote}
        </p>
        <div className="grid c3">
          <div className="card">
            <h3>{dict[lang].design.trackClaim}</h3>
            <p>{dict[lang].design.trackClaimNote}</p>
            <p style={{ marginTop: 10 }}>
              <span className="badge">{dict[lang].design.trackOpen}</span>{" "}
              <strong>{fill(dict[lang].design.pts, { n: 100 })}</strong>
            </p>
          </div>
          <div className="card">
            <h3>{dict[lang].design.trackLift}</h3>
            <p>{dict[lang].design.trackLiftNote}</p>
            <p style={{ marginTop: 10 }}>
              <span className="badge">
                {LIFT_TRACK_OPEN
                  ? dict[lang].design.trackOpen
                  : dict[lang].design.openingSoon}
              </span>{" "}
              <strong>{fill(dict[lang].design.pts, { n: 75 })}</strong>
            </p>
          </div>
          <div className="card">
            <h3>{dict[lang].design.trackBilingual}</h3>
            <p>{dict[lang].design.trackBilingualNote}</p>
            <p style={{ marginTop: 10 }}>
              <span className="badge">{dict[lang].design.openingSoon}</span>{" "}
              <strong>{fill(dict[lang].design.pts, { n: 50 })}</strong>
            </p>
          </div>
          <div className="card">
            <h3>{dict[lang].design.trackFinding}</h3>
            <p>{dict[lang].design.trackFindingNote}</p>
            <p style={{ marginTop: 10 }}>
              <span className="badge">{dict[lang].design.trackOpen}</span>{" "}
              <strong>{fill(dict[lang].design.pts, { n: 40 })}</strong>
            </p>
          </div>
          <div className="card">
            <h3>{dict[lang].design.trackMachinery}</h3>
            <p>{dict[lang].design.trackMachineryNote}</p>
            <p style={{ marginTop: 10 }}>
              <span className="badge">{dict[lang].design.openingSoon}</span>{" "}
              <strong>{fill(dict[lang].design.pts, { n: 150 })}</strong>
            </p>
          </div>
        </div>
      </section>
      <section className="block discreet">
        <p className="kicker">{t.findingsKicker}</p>
        <h3>{t.findingsH2}</h3>
        <p className="sub">{t.findingsText}</p>
        <p className="sub" style={{ marginBottom: 0 }}>
          <Link href="/report">{t.findingsLink}</Link> ·{" "}
          <Link href="/findings">{t.findingsBoardLink}</Link>
        </p>
      </section>
      <section className="block discreet">
        <p className="kicker">{t.typesKicker}</p>
        <h3>{t.typesH2}</h3>
        <p className="sub">{t.typesSub}</p>
        <div className="grid c2">
          {types.map((x) => (
            <div className="card" key={x.name}>
              <h3>{x.name}</h3>
              <p>{x.detail}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="block" id="api">
        <p className="kicker">{j.apiKicker}</p>
        <h2>{j.apiH2}</h2>
        <p className="sub">{j.apiSub}</p>
        <table>
          <thead>
            <tr>
              <th>{j.apiThAddr}</th>
              <th>{j.apiThWhat}</th>
            </tr>
          </thead>
          <tbody>
            {j.apiRows.map((r, i) => (
              <tr key={i}>
                <td data-label={j.apiThAddr} className="mono-cell">
                  {r.addr.startsWith("http://") ||
                  r.addr.startsWith("https://") ? (
                    <a href={r.addr}>{r.addr}</a>
                  ) : (
                    r.addr
                  )}
                </td>
                <td data-label={j.apiThWhat}>{r.what}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="sub" style={{ marginTop: 24 }}>
          {j.apiNote}
        </p>
        <p className="sub" style={{ marginTop: 12 }}>
          {j.apiStewardA}
          <a href="https://github.com/richardsondx/steward">
            {j.apiStewardLink}
          </a>
          {j.apiStewardB}
        </p>
      </section>
    </div>
  );
}

const layers = ["text", "rules", "logic", "meaning"] as const;
function LayerPicker() {
  const { tr } = useCivic();
  const [layer, select] = useState<typeof layers[number]>("rules");
  useEffect(() => {
    function sync() {
      const params = new URLSearchParams(location.search);
      const requested = params.get("layer");
      select(layers.find(key => key === requested) ??
        (location.hash === "#layer4" || location.hash === "#meaning-task" || params.has("meaning") ? "meaning" : "rules"));
    }
    sync();
    window.addEventListener("popstate", sync);
    window.addEventListener("hashchange", sync);
    return () => {
      window.removeEventListener("popstate", sync);
      window.removeEventListener("hashchange", sync);
    };
  }, []);
  const labels = [tr("Text","Texte"), tr("Rules","Règles"), tr("Logic","Logique"), tr("Meaning","Sens")];
  return <section id="layer4" className="layerPicker" data-layer={layer}>
    <div id="layers" className="layerButtons" role="group" aria-label={tr("Federal layers","Couches fédérales")}>
      {layers.map((key,i)=><button type="button" key={key} aria-pressed={key===layer} onClick={()=>{
        if (key===layer) return;
        const url=new URL(location.href);
        url.searchParams.set("layer",key);
        url.hash="layers";
        history.pushState(null,"",url);
        select(key);
      }}><span>0{i+1}</span> {labels[i]}</button>)}
    </div>
    {layer==="meaning"?<Meaning ledger/>:<Progress key={layer} layer={layer}/>}
  </section>;
}
