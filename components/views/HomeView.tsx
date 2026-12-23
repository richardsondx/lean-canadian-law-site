"use client";
import { Showcase } from "@/app/side-by-side/Comparison";
import CityProgress from "../CityProgress";
import BuildingProgress from "../BuildingProgress";
import CompletedLayer from "@/components/CompletedLayer";
import { proofForLift, reuseLabel, integrationLabel } from "@/lib/lift";
import FederalText from "../FederalText";import Meaning from "../Meaning";
import { displayDate, torontoDay } from "@/lib/toronto.mjs";
import { checksRun, checkProgress } from "@/lib/checks";
import { useState } from "react";
import Link from "next/link";

import { useLanguage } from "@/components/LanguageProvider";
import {
  supporters,
  statusClass,
  blockRulesCount,
  blockReadiness,
  mergeBlockContributors,
  LIFT_TRACK_OPEN,
} from "@/lib/data";
import { rulesBlocker } from "@/lib/federal-gates";
import ChallengeBanner from "../ChallengeBanner";
import AvatarFaces from "@/components/AvatarFaces";
import { coveragePr } from "@/lib/coverage-pr";
import BlockCredits from "@/components/BlockCredits";
import LayerTip from "@/components/LayerTip";

import {
  useSiteData,
  displayStatus,
  pictureStage,
  liftClaimFor,
  liftRecordFor,
} from "@/lib/site-data";
import { dict, fill, blockTitle, actLabel } from "@/lib/i18n";
import { latestDay } from "@/lib/claims";

import PriorityWork from "@/components/PriorityWork";

import { useCivic, Landing, ResearchAndCoverage, Activity } from "../Civic";
export default function HomeView() {
  const { lang } = useLanguage();
  const t = dict[lang].home;

  return (
    <div className="wrap">
      <Landing />
      <Showcase />
      <CityProgress />
      <BuildingProgress />
      <PriorityWork />
      <ResearchAndCoverage />
      <Activity />
      <section className="sponsor-band">
        {["Sponsor", "Supporter", "Backer"].map((tier) => {
          const members = supporters.filter(
            (x) =>
              x.tier === tier ||
              (tier === "Sponsor" && x.tier === "Lead Sponsor"),
          );
          if (!members.length) return null;
          const heading =
            tier === "Sponsor"
              ? members.length === 1
                ? t.sponsorThanks
                : t.sponsorThanksPlural
              : tier === "Supporter"
                ? t.supportersHead
                : fill(
                    members.length === 1 ? t.backersCountOne : t.backersCount,
                    { n: members.length },
                  );
          return (
            <div key={tier} className="band-group">
              <p className="band-title">{heading}</p>
              <div className="partnerLogos">
                {members.map((x) => (
                  <a
                    key={x.name}
                    className={
                      tier === "Sponsor"
                        ? "footer-slot footer-slot-filled"
                        : "smallPartner"
                    }
                    href={x.link ?? x.website}
                    target="_blank"
                    rel="noreferrer"
                    style={{ background: x.background }}
                  >
                    <img src={x.logo} alt={x.name} />
                  </a>
                ))}
              </div>
            </div>
          );
        })}
        <Link className="logo-pill" href="/sponsors/#tiers">
          {t.logoPill}
        </Link>
      </section>

      <FederalMilestone />
    </div>
  );
}
function FederalMilestone() {
  const { tr, fmt, live } = useCivic();
  const { acts, regs, sections } = live.counts;
  return (
    <>
      <section className="federalFinish" aria-labelledby="federal-title">
        <p className="kicker">✓ {tr("Federal · Library release complete", "Fédéral · Publication terminée")}</p>
        <h2 id="federal-title">{tr("We built the Federal Law Library!", "Ensemble, nous avons créé la bibliothèque de droit fédéral !")}</h2>
        <p>{tr("Thank you to everyone who indexed the law, wrote rules and checked proofs. Your work is now searchable in one place.", "Merci à toutes les personnes qui ont indexé les textes, rédigé les règles et vérifié les preuves. Votre travail est maintenant accessible au même endroit.")}</p>
        <dl>
          {[
            [tr("Acts", "Lois"), acts],
            [tr("Regulations", "Règlements"), regs],
            [tr("Sections indexed", "Articles indexés"), sections],
            [tr("Rules written", "Règles rédigées"), live.rulesWritten ?? 10595],
          ].map(([label, count]) => (
            <div key={label}><dt>{label}</dt><dd>{fmt(Number(count))}</dd></div>
          ))}
        </dl>
        <Link className="btn" href="/library/">{tr("Explore the Law Library", "Explorer la bibliothèque juridique")} →</Link>
      </section>
      <details className="federalRecord">
        <summary>{tr("Federal verification progress by Act", "Suivi des vérifications fédérales par loi")}</summary>
        <DetailsBoard showContribute />
      </details>
    </>
  );
}

export function DetailsBoard({showContribute=false}:{showContribute?:boolean}) {
  // Minimize state for Act groups in the Layer 2 and Layer 3 sections:
  // a group whose every block is complete for that layer starts
  // minimized as one compact bar. The record below only stores groups
  // the reader has toggled; anything untouched follows that default.
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({});
  const groupOpen = (key: string, complete: boolean) =>
    openGroups[key] ?? !complete;
  const toggleGroup = (key: string, complete: boolean) =>
    setOpenGroups((s) => ({ ...s, [key]: !(s[key] ?? !complete) }));
  const live = useSiteData();
  const picture = live.liveLifts ?? live.federalPicture;
  const liftBlocks = live.liveLifts && live.liveRules ? live.liveRules.blocks : live.blocks;
  const { blocks, rulesByBlock } = live.liveRules ?? live;
  const done = blocks.filter((b) => b.status === "done");
  const taken = (b: (typeof blocks)[number]) => {
    const st = displayStatus(b, live.claimsByBlock);
    return st === "claimed" || st === "in-review" || st === "claim-waiting";
  };
  const claimed = blocks.filter(taken);
  const unclaimed = blocks.filter(
    (b) => displayStatus(b, live.claimsByBlock) === "unclaimed" && !rulesBlocker(b, blocks, live.claimsByBlock),
  );
  const locked = blocks.length - done.length - claimed.length - unclaimed.length;
  const actOrder = ["Income Tax Act (I-3.3)", "Criminal Code (C-46)"];
  const actGroups = [
    ...actOrder,
    ...blocks.map((b) => b.act).filter((a) => !actOrder.includes(a)),
  ]
    .filter((a, i, arr) => arr.indexOf(a) === i)
    .map((act) => ({ act, items: blocks.filter((b) => b.act === act) }))
    .filter((g) => g.items.length > 0);
  const liftGroups = (() => {
    const byAct = new Map<string, (typeof blocks)[number][]>();
    for (const b of liftBlocks) {
      if (b.status !== "done") continue;
      if (!byAct.has(b.act)) byAct.set(b.act, []);
      byAct.get(b.act)!.push(b);
    }
    return [...byAct.entries()]
      .map(([act, items], i) => ({ act, items, first: i }))
      .sort((a, b) => b.items.length - a.items.length || a.first - b.first)
      .map(({ act, items }) => ({ act, items }));
  })();
  const blockRules = (b: (typeof blocks)[number]) =>
    live.rulesByBlock[b.id] ?? blockRulesCount(b);
  const { lang } = useLanguage();
  const t = dict[lang].home;
  const d = dict[lang].design;
  const c = dict[lang].common;
  const loc = lang === "fr" ? "fr-CA" : "en-US";
  const segW = (n: number) => `${(n / blocks.length) * 100}%`;
  return (
    <>
      <section className="block" id="federal-map">
        <FederalText/>
        <p className="layer-label layer-label-row">
          <span>{d.layer2}</span>
          <LayerTip layer={2} />
        </p>
        <CompletedLayer title={t.rulesTitle} done={done.length} total={blocks.length}>
        <div className="card map-panel rules-panel">
          <div className="rulesHeading">
            <h3>{t.rulesTitle}</h3>
            {showContribute && (
              <Link className="btn" href="/contribute/">
                {lang === "fr" ? "Contribuer" : "Contribute"} →
              </Link>
            )}
          </div>
          <p className="rules-intro">{t.rulesNote}</p>
          <div
            className="segbar"
            role="img"
            aria-label={fill(t.progressTitle, {
              done: done.length,
              total: blocks.length,
            })}
            style={{ marginTop: 14 }}
          >
            <span
              className="seg seg-done"
              style={{ width: segW(done.length) }}
            />
            <span
              className="seg seg-claimed"
              style={{ width: segW(claimed.length) }}
            />
            <span
              className="seg seg-open"
              style={{ width: segW(unclaimed.length) }}
            />
            {!!locked && <span className="seg seg-locked" style={{ width: segW(locked) }} />}
          </div>
          <div className="legend">
            <span>
              <i className="sw sw-done" />
              {fill(t.legendDone, { n: done.length })}
            </span>
            <span>
              <i className="sw sw-claimed" />
              {fill(t.legendClaimed, { n: claimed.length })}
            </span>
            <span>
              <i className="sw sw-open" />
              {fill(t.legendOpen, { n: unclaimed.length })}
            </span>
            {!!locked && <span><i className="sw sw-locked" />{locked} {lang === "fr" ? "verrouillés" : "locked"}</span>}
          </div>
          {actGroups.map((g) => {
            const gDone = g.items.filter((b) => b.status === "done").length;
            const gTaken = g.items.filter((b) => {
              const st = displayStatus(b, live.claimsByBlock);
              return (
                st === "claimed" || st === "in-review" || st === "claim-waiting"
              );
            }).length;
            const gOpen = g.items.filter(
              (b) => displayStatus(b, live.claimsByBlock) === "unclaimed" && !rulesBlocker(b, blocks, live.claimsByBlock),
            ).length;
            const gRules = g.items.reduce(
              (n, b) =>
                n + (rulesByBlock[b.id] ?? blockRulesCount(b) ?? 0),
              0,
            );
            const gCounts = (
              <>
                {fill(t.actPieces, { n: g.items.length })} ·{" "}
                {fill(gDone === 1 ? t.actProgressDoneOne : t.actProgressDone, {
                  n: gDone,
                })}{" "}
                · {fill(t.actProgressTaken, { n: gTaken })} ·{" "}
                {fill(gOpen === 1 ? t.actProgressOpenOne : t.actProgressOpen, {
                  n: gOpen,
                })}
                {gRules > 0
                  ? ` · ${fill(gRules === 1 ? t.actProgressRulesOne : t.actProgressRules, { n: gRules })}`
                  : ""}
              </>
            );
            // Layer 2 completeness: every block in the Act is done.
            const gComplete = g.items.length > 0 && gDone === g.items.length;
            const gKey = `l2:${g.act}`;
            const gExpanded = groupOpen(gKey, gComplete);
            const gPeople = [
              ...new Map(
                g.items
                  .flatMap((b) =>
                    mergeBlockContributors(
                      b,
                      live.contributorsByBlock[b.id] ?? [],
                    ),
                  )
                  .map((p) => [p.github, p] as const),
              ).values(),
            ];
            if (gComplete && !gExpanded) {
              return (
                <div className="act-group" key={g.act}>
                  <button
                    type="button"
                    className="act-bar"
                    aria-expanded={false}
                    onClick={() => toggleGroup(gKey, gComplete)}
                  >
                    <span className="act-bar-name">
                      {actLabel(g.act, lang)}
                    </span>
                    <span className="status done">{d.groupComplete}</span>
                    <span className="act-progress">{gCounts}</span>
                    {gPeople.length > 0 && (
                      <span className="act-bar-people">
                        <AvatarFaces people={gPeople} links={false} />
                        {fill(
                          gPeople.length === 1
                            ? d.groupContributorOne
                            : d.groupContributors,
                          { n: gPeople.length },
                        )}
                      </span>
                    )}
                    <span className="act-bar-action">
                      {d.showBlocks}
                      <span className="done-chevron" aria-hidden="true">
                        ▾
                      </span>
                    </span>
                  </button>
                </div>
              );
            }
            return (
              <div className="act-group" key={g.act}>
                <div className="act-head">
                  <h4>{actLabel(g.act, lang)}</h4>
                  <p className="act-progress">{gCounts}</p>
                  {gComplete && (
                    <button
                      type="button"
                      className="act-min-btn"
                      aria-expanded={true}
                      onClick={() => toggleGroup(gKey, gComplete)}
                    >
                      {d.hideBlocks}
                      <span className="done-chevron" aria-hidden="true">
                        ▴
                      </span>
                    </button>
                  )}
                </div>
                <div className="bt-grid">
                  {g.items.map((b) => {
                    const r = blockReadiness(b);
                    const rules = rulesByBlock[b.id] ?? r.rules;
                    const ready = r.judged
                      ? t.readyJudged
                      : r.secondReader
                        ? t.readySecondReader
                        : rules !== null && rules > 0
                          ? t.readyWrittenOnly
                          : null;
                    const people = mergeBlockContributors(
                      b,
                      live.contributorsByBlock[b.id] ?? [],
                    );
                    const claim = live.claimsByBlock[b.id] ?? null;
                    // The one person the card names: the writer on a done
                    // block, the claimant on a claimed one. The rest of
                    // the block's people stay in the face stack below.
                    const primary =
                      b.status === "done"
                        ? (people.find((p) => p.role === "writer") ??
                          people[0] ??
                          null)
                        : claim
                          ? {
                              github: claim.author,
                              role: "claimant" as string | null,
                            }
                          : (people.find(
                              (p) =>
                                p.role === "holder" || p.role === "claimant",
                            ) ?? null);
                    const rest = primary
                      ? people.filter((p) => p.github !== primary.github)
                      : people;
                    // The claim clock, discreet: the lease runs 48 hours from
                    // the last recorded progress. The base is the latest of
                    // the claim date, the registry's last update, and the
                    // claim's lastProgress date when the generator publishes
                    // one (the holder's latest progress comment on the claim
                    // issue, or the last update on the holder's pull request
                    // under the claim); for a claim still waiting on the
                    // registry, the base starts from the claim's filing date,
                    // with lastProgress counting the same way.
                    const dispSt = rulesBlocker(b, blocks, live.claimsByBlock) ? "locked" : displayStatus(b, live.claimsByBlock);
                    let clock: string | null = null;
                    if (dispSt === "claimed" || dispSt === "claim-waiting") {
                      const base =
                        dispSt === "claimed"
                          ? (latestDay(
                              b.claimedOn,
                              b.updated,
                              claim?.lastProgress,
                            ) ??
                            claim?.createdAt ??
                            null)
                          : latestDay(
                              claim?.createdAt,
                              b.claimedOn,
                              claim?.lastProgress,
                            );
                      if (base) {
                        const exp = new Date(base + "T12:00Z");
                        exp.setUTCDate(exp.getUTCDate() + 2);
                        const expStr = exp.toISOString().slice(0, 10);
                        const todayStr = torontoDay(new Date());
                        const dateTxt = displayDate(expStr, loc, {
                          month: "short",
                          day: "numeric",
                        });
                        clock =
                          expStr >= todayStr
                            ? fill(t.claimClock, { date: dateTxt })
                            : fill(t.claimClockLapsed, { date: dateTxt });
                      }
                    }
                    // While a block is in review, its merged count is
                    // still zero; the count that means anything is the
                    // one in its open pull request, published on the
                    // block as prRules with the PR number in pr (the
                    // claim's PR is the fallback for the number).
                    const prNum =
                      dispSt === "in-review"
                        ? (b.pr ?? claim?.pr ?? null)
                        : null;
                    const tilePr = coveragePr(live, b);
                    const prRules =
                      prNum !== null && typeof b.prRules === "number"
                        ? b.prRules
                        : null;
                    return (
                      <article
                        key={b.id}
                        className={`btile btile-${dispSt}`}
                      >
                        <Link
                          href={
                            b.status === "done"
                              ? `/b/${b.id}/judge`
                              : `/b/${b.id}/`
                          }
                          className="tile-link"
                        >
                          <span className="btile-name">
                            {blockTitle(b.id, b.title, lang)}
                          </span>
                          <span className="btile-meta">
                            <span
                              className={`status ${statusClass(dispSt)}`}
                            >
                              {dispSt === "locked" ? (lang === "fr" ? "Verrouillé" : "Locked") : c.blockStatus[dispSt] ?? dispSt}
                            </span>
                            {prRules !== null && prNum !== null ? (
                              <span className="btile-count">
                                {fill(t.tileRulesInPr, {
                                  n: prRules,
                                  pr: prNum,
                                })}
                              </span>
                            ) : (
                              !claim?.branch && rules !== null && (
                                <span className="btile-count">
                                  {fill(t.tileRules, { n: rules })}
                                </span>
                              )
                            )}
                          </span>
                          {ready && (
                            <span className="btile-ready">{ready}</span>
                          )}
                          {b.status === "done" && (
                            <span className="btile-ready">
                              {pictureStage(picture, b.id) === "logic-lifted"
                                ? d.stageLifted
                                : pictureStage(picture, b.id) ===
                                    "bilingual-m3-verified"
                                  ? d.stageBilingual
                                  : d.stageProse}
                            </span>
                          )}
                        </Link>
                        {b.status === "done" && (
                          <Link className="checkLink" href={`/b/${b.id}/judge/`}>
                            {checkProgress(checksRun(live, b), lang)} · {lang === "fr" ? "Vérifier" : "Run a check"} →
                          </Link>
                        )}
                        <BlockCredits
                          names={[
                            primary?.github,
                            ...rest.map((p) => p.github),
                            ...(live.judgingHistory[b.id] ?? []).map(
                              (record) => record.judge,
                            ),
                          ]}
                          pr={tilePr.n}
                          check={tilePr.check}
                          role={
                            primary?.role ? t.cardRoles[primary.role] : null
                          }
                        />
                        {claim?.branch && !claim.pr && (
                          <a className="btile-clock" href={`https://github.com/richardsondx/lean-canadian-law/tree/${claim.branch}`}>
                            {lang === "fr" ? "Branche publiée · aucune demande ouverte" : "Branch pushed · no open PR"}
                          </a>
                        )}
                        {claim?.pr && live.submissions.open.find(p => p.number === claim.pr)?.draft && (
                          <span className="btile-clock">{lang === "fr" ? "Brouillon" : "Draft PR"}</span>
                        )}
                        {clock && <span className="btile-clock">{clock}</span>}
                      </article>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
        </CompletedLayer>
        <p id="layer3" className="layer-label layer-label-row">
          <span>{d.layer3}</span>
          <LayerTip layer={3} />
        </p>
        <CompletedLayer title={lang === "fr" ? "Logique formalisée" : "Logic lifted"} done={liftBlocks.filter(b => b.status === "done" && pictureStage(picture, b.id) !== "prose-encoded" && !liftClaimFor(picture, b.id)).length} total={liftBlocks.length}>
        <div className="card map-panel logic-panel">
          <p style={{ margin: 0 }}>
            {fill(d.liftingLine, {
              done: picture.layers.coverage.blocksDone,
              lifted: picture.layers.lifting.blocksLifted,
              bilingual: picture.layers.lifting.bilingualVerified,
            })}
          </p>
          {(() => {
            const doneCount = liftBlocks.filter((b) => b.status === "done").length;
            const liftedN = picture.layers.lifting.blocksLifted;
            const claimedN =
              picture.layers.lifting.blocksLiftClaimed ??
              Object.values(picture.blockLiftClaims ?? {}).filter(
                (c) => c.state === "claimed",
              ).length;
            const openN = Math.max(0, doneCount - liftedN - claimedN);
            const w = (n: number) =>
              doneCount > 0 ? `${(n / doneCount) * 100}%` : "0%";
            return (
              <>
                <div
                  className="segbar"
                  role="img"
                  aria-label={d.layer3}
                  style={{ marginTop: 14 }}
                >
                  <span
                    className="seg seg-done"
                    style={{ width: w(liftedN) }}
                  />
                  <span
                    className="seg seg-claimed"
                    style={{ width: w(claimedN) }}
                  />
                  <span className="seg seg-open" style={{ width: w(openN) }} />
                </div>
                <div className="legend">
                  <span>
                    <i className="sw sw-done" />
                    {fill(d.liftLegendLifted, { n: liftedN })}
                  </span>
                  <span>
                    <i className="sw sw-claimed" />
                    {fill(d.liftLegendClaimed, { n: claimedN })}
                  </span>
                  <span>
                    <i className="sw sw-open" />
                    {fill(d.liftLegendOpen, { n: openN })}
                  </span>
                </div>
              </>
            );
          })()}
          <div style={{ marginTop: 6 }}>
            {liftGroups.map((g) => {
              const gLifted = g.items.filter(
                (b) => pictureStage(picture, b.id) !== "prose-encoded",
              ).length;
              const gClaimed = g.items.filter((b) =>
                liftClaimFor(picture, b.id),
              ).length;
              const gOpen = g.items.length - gLifted - gClaimed;
              const gCounts = (
                <>
                  {fill(t.actPieces, { n: g.items.length })} ·{" "}
                  {fill(d.liftLegendLifted, { n: gLifted })} ·{" "}
                  {fill(d.liftLegendClaimed, { n: gClaimed })} ·{" "}
                  {fill(d.liftLegendOpen, { n: gOpen })}
                </>
              );
              // Layer 3 completeness: every block in the group is lifted
              // (nothing lift claimed, nothing unclaimed), the same
              // counts this group's own header line shows.
              const gComplete =
                g.items.length > 0 &&
                gLifted === g.items.length &&
                gClaimed === 0 &&
                gOpen === 0;
              const gKey = `l3:${g.act}`;
              const gExpanded = groupOpen(gKey, gComplete);
              const gPeople = [
                ...new Map(
                  g.items
                    .flatMap((b) =>
                      mergeBlockContributors(
                        b,
                        live.contributorsByBlock[b.id] ?? [],
                      ),
                    )
                    .map((p) => [p.github, p] as const),
                ).values(),
              ];
              if (gComplete && !gExpanded) {
                return (
                  <div className="act-group" key={g.act}>
                    <button
                      type="button"
                      className="act-bar"
                      aria-expanded={false}
                      onClick={() => toggleGroup(gKey, gComplete)}
                    >
                      <span className="act-bar-name">
                        {actLabel(g.act, lang)}
                      </span>
                      <span className="status done">{d.groupComplete}</span>
                      <span className="act-progress">{gCounts}</span>
                      {gPeople.length > 0 && (
                        <span className="act-bar-people">
                          <AvatarFaces people={gPeople} links={false} />
                          {fill(
                            gPeople.length === 1
                              ? d.groupContributorOne
                              : d.groupContributors,
                            { n: gPeople.length },
                          )}
                        </span>
                      )}
                      <span className="act-bar-action">
                        {d.showBlocks}
                        <span className="done-chevron" aria-hidden="true">
                          ▾
                        </span>
                      </span>
                    </button>
                  </div>
                );
              }
              return (
                <div className="act-group" key={g.act}>
                  <div className="act-head">
                    <h4>{actLabel(g.act, lang)}</h4>
                    <p className="act-progress">{gCounts}</p>
                    {gComplete && (
                      <button
                        type="button"
                        className="act-min-btn"
                        aria-expanded={true}
                        onClick={() => toggleGroup(gKey, gComplete)}
                      >
                        {d.hideBlocks}
                        <span className="done-chevron" aria-hidden="true">
                          ▴
                        </span>
                      </button>
                    )}
                  </div>
                  <div className="bt-grid">
                    {g.items.map((b) => {
                      const stage = pictureStage(picture, b.id);
                      const rules = blockRules(b);
                      const lc =
                        stage === "prose-encoded"
                          ? liftClaimFor(picture, b.id)
                          : null;
                      const rec = liftRecordFor(picture, b.id);
                      const proof = proofForLift(live, b.id);
                      return (
                        <article
                          key={b.id}
                          className={
                            stage !== "prose-encoded"
                              ? "btile btile-done"
                              : lc
                                ? "btile btile-claim-waiting"
                                : "btile btile-unclaimed"
                          }
                        >
                          <Link className="tile-link" href={`/b/${b.id}/lift`}>
                            <span className="btile-name">
                              {blockTitle(b.id, b.title, lang)}
                            </span>
                            <span className="btile-meta">
                              {stage !== "prose-encoded" ? (
                                <span className="status done">
                                  {stage === "logic-lifted"
                                    ? d.stageLifted
                                    : d.stageBilingual}
                                </span>
                              ) : lc ? (
                                <span className="status progress">
                                  {lc.pr ? (live.submissions.open.find(p => p.number === lc.pr)?.draft
                                    ? (lang === "fr" ? "Brouillon" : "Draft PR") : c.blockStatus["in-review"]) : d.liftPillClaimed}
                                </span>
                              ) : (
                                <span
                                  className={`status ${statusClass("unclaimed")}`}
                                >
                                  {proof ? integrationLabel(lang) : d.liftUnclaimed}
                                </span>
                              )}
                              {rules !== null && (
                                <span className="btile-count">
                                  {fill(t.tileRules, { n: rules })}
                                </span>
                              )}
                            </span>
                            {stage === "prose-encoded" && (
                              <span className="btile-ready">
                                {proof ? reuseLabel(proof, lang) : d.stageProse}
                              </span>
                            )}
                          </Link>
                          <BlockCredits
                            names={[rec?.lifter ?? lc?.claimant]}
                            pr={
                              rec?.liftPr ??
                              lc?.pr ?? null
                            }
                            role={
                              rec?.lifter
                                ? t.cardRoles.lifter
                                : lc?.claimant
                                  ? t.cardRoles.liftClaimant
                                  : null
                            }
                          />
                          {rec?.branch && !rec.pr && (
                            <a className="btile-clock" href={`https://github.com/richardsondx/lean-canadian-law/tree/${rec.branch}`}>
                              {lang === "fr" ? "Branche publiée · aucune demande ouverte" : "Branch pushed · no open PR"}
                            </a>
                          )}
                          {rec?.liftPr && rec.issue && (
                            <a className="btile-clock" href={`https://github.com/richardsondx/lean-canadian-law/issues/${rec.issue}`}>
                              {lang === "fr" ? "Fusion effectuée · réservation ouverte" : "Merged · claim still open"} #{rec.issue}
                            </a>
                          )}
                        </article>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
          <p style={{ marginTop: 14, marginBottom: 0 }}>
            {LIFT_TRACK_OPEN ? d.liftGateOpen : d.liftGate}{" "}
            <Link href="/contribute/guide/#tracks">{d.tracksLink}</Link> ·{" "}
            <Link href="/faq">{d.faqStagesLink}</Link>
          </p>
        </div>
        </CompletedLayer>
      </section>
      {showContribute && <Meaning />}
    </>
  );
}
