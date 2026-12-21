"use client";
import type { Block } from "@/lib/claims";
import ReviewModels from "../ReviewModels";
import Link from "next/link";
import { proofSources, proofForLift, reuseLabel, integrationLabel } from "@/lib/lift";
import { meaningTaskHref } from "@/lib/meaning";
import BlockActivity from "@/components/BlockActivity";
import CopyBox from "@/components/CopyBox";
import HolderLink from "@/components/HolderLink";
import PrBadge from "@/components/PrBadge";
import ReleaseClaim from "@/components/ReleaseClaim";
import { useLanguage } from "@/components/LanguageProvider";
import {
  blocks as bakedBlocks,
  siteConfig,
  statusClass,
  blockRulesCount,
} from "@/lib/data";
import {
  useSiteData,
  liveRulesBlock,
  pictureStage,
  liftClaimFor,
  liftRecordFor,
  displayStatus,
} from "@/lib/site-data";

import { blockBrief, liftBrief } from "@/lib/briefs";
import { dict, fill, blockTitle, actLabel } from "@/lib/i18n";

import { CHECK_GOAL, checksRun, checkProgress } from "@/lib/checks";

// One task per page: a block's Judge page, Lift page, or Write page
// shows only that task. Layer and task name, what the work is, claim
// needed or not, points, the task's own status, and its own copy box
// pointing at its own brief. A claimed lift names the claimant and
// offers no new claim copy.
export default function TaskView({
  id,
  task,
  registryBlock,
}: {
  registryBlock?: Block;
  id: string;
  task: "lift" | "judge";
}) {
  const { lang } = useLanguage();
  const t = dict[lang].block;
  const c = dict[lang].common;
  const live = useSiteData();
  const lift = task === "lift";
  const judge = task === "judge";
  const { blocks, rulesByBlock } = (judge ? live.liveRules : undefined) ?? live;
  const b = (judge ? liveRulesBlock(live, id, registryBlock) : undefined)
    ?? registryBlock ?? blocks.find((x) => x.id === id) ?? bakedBlocks.find((x) => x.id === id)!;
  const title = blockTitle(b.id, b.title, lang);
  const liftStage = pictureStage(live.federalPicture, b.id);
  const liftClaim =
    liftStage === "prose-encoded"
      ? liftClaimFor(live.federalPicture, b.id)
      : null;
  const liftRec =
    liftStage !== "prose-encoded"
      ? liftRecordFor(live.federalPicture, b.id)
      : null;
  const tr = (en: string, fr: string) => (lang === "fr" ? fr : en);
  const path = "/b/" + id + "/";
  const repo = "https://github.com/richardsondx/lean-canadian-law";
  const briefUrl = siteConfig.domain + path + (lift ? "lift.txt" : "agent.txt");
  const done = b.status === "done";
  const blocked = !done && !(lift && (liftClaim || liftStage !== "prose-encoded"));

  const lifted = lift && liftStage !== "prose-encoded";
  const proof = lift && done && !lifted ? proofForLift(live, id) : undefined;
  const sources = proof ? proofSources(live, id) : [];
  const unknown = lift && done && !lifted && !liftClaim && !live.generatedAt;
  const held = lift && liftClaim;
  const pendingPr = held && held.pr === 1821 ? held.pr : null;
  const status = displayStatus(b, live.claimsByBlock);
  const history = live.judgingHistory[id] ?? [];
  const checks = checksRun(live, b);
  const last = history[history.length - 1];
  const layer = lift ? t.liftLayer : t.judgeLayer;
  const heading = unknown
    ? tr("Logic in Lean", "Logique en Lean")
    : judge
      ? tr("Review the rules", "Vérifier les règles")
      : lifted
        ? tr("Logic in Lean", "Logique en Lean")
        : proof ? integrationLabel(lang) : tr("Encode the logic", "Formaliser la logique");
  const intro = judge
    ? tr(
        "Your agent checks each rule against both versions of the Act. A different model family gives the draft a fresh reading.",
        "Votre agent vérifie chaque règle dans les deux langues. Une autre famille de modèles apporte un regard neuf.",
      )
    : lifted
      ? tr(
          "The merged changes show how the agent represented the conditions in Lean.",
          "Les modifications intégrées montrent comment l’agent a formalisé les conditions en Lean.",
        )
      : proof ? tr("Reuse the verified interpretations. Connect matching tests to the rules and add only missing conditions.", "Réutilisez les interprétations vérifiées. Reliez les tests correspondants aux règles et ajoutez uniquement les conditions manquantes.") : tr(
          "Your agent turns conditions into tests Lean can run, keeping the original rules intact.",
          "Votre agent transforme les conditions en tests exécutables par Lean et conserve les règles originales.",
        );
  const steps = judge
    ? [
        tr(
          "Your agent gathers the English and French texts, definitions and any rules that take precedence.",
          "Votre agent rassemble les deux versions de la loi, les définitions et les règles prioritaires.",
        ),
        tr(
          "It compares each rule with the source and runs the test cases.",
          "Il compare chaque règle au texte et exécute les tests.",
        ),
        tr(
          "It files the verdicts separately from any fixes in",
          "Il dépose les verdicts séparément des corrections dans",
        ) +
          " `verifications/" +
          id +
          "/`.",
      ]
    : [
        tr(
          "Your agent checks GitHub for an existing claim before opening",
          "Votre agent vérifie les réservations sur GitHub avant d’ouvrir",
        ) +
          " `Lift: " +
          id +
          "`.",
        tr(
          "It checks existing proofs first, reuses matching predicates and records any gaps.",
          "Il vérifie les preuves existantes, réutilise les prédicats pertinents et signale les lacunes.",
        ),
        tr(
          "Its pull request includes the claim, counts, gaps, second reading and check results.",
          "Sa demande de fusion inclut la réservation, les décomptes, les lacunes, la relecture et les résultats des tests.",
        ),
      ];
  const issue = held && held.issue ? repo + "/issues/" + held.issue : null;
  const brief = lift ? liftBrief(b) : blockBrief(b);
  const inlineBrief = judge || !!registryBlock;
  const prompt = <CopyBox text={inlineBrief ? brief : `Read ${briefUrl} and follow it.`} />;
  const showBrief = !blocked && !unknown && !lifted && !pendingPr;
  return (
    <div className="wrap blockPage taskPage">
      <header className="blockHero">
        <div>
          <p className="blockCrumb">
            <Link href={path}>← {id}</Link> / {layer}
          </p>
          <h1>{heading}</h1>
          <h2>{title}</h2>
          <p>
            {actLabel(b.act, lang)}
            {b.scope && " · " + b.scope}
          </p>
          {judge && done && (
            <div className="checkGoal">
              <strong>
                {checkProgress(checks, lang)}
              </strong>
              <progress
                aria-label={tr("Suggested check goal", "Objectif de vérifications suggéré")}
                value={Math.min(checks, CHECK_GOAL)}
                max={CHECK_GOAL}
              />
              <ReviewModels block={b} count={checks} />
              {checks >= CHECK_GOAL
                ? tr("More reviews are still welcome.", "Vous pouvez encore participer.")
                : tr("Help reach the goal by checking these rules with your coding agent.", "Aidez-nous à atteindre l’objectif en vérifiant ces règles avec votre agent de programmation.")}
            </div>
          )}
          <div className="blockActions">
            {unknown ? (
              <a
                className="btn"
                href={
                  repo +
                  "/issues?q=" +
                  encodeURIComponent("is:issue Lift: " + id)
                }
              >
                {tr("Check GitHub", "Consulter GitHub")} ↗
              </a>
            ) : blocked ? (
              <Link className="btn" href={path + "#agent"}>
                {tr("Start with your agent", "Démarrer avec votre agent")} →
              </Link>
            ) : lifted && liftRec?.liftPr ? (
              <a
                className="btn"
                href={repo + "/pull/" + liftRec.liftPr + "/files"}
              >
                {tr("View code changes", "Voir les modifications")} ↗
              </a>
            ) : pendingPr ? (
              <a className="btn" href={repo + "/pull/" + pendingPr}>
                {tr("View pull request", "Voir la demande de fusion")} ↗
              </a>
            ) : held || lifted ? (
              <Link className="btn" href="/#layer3">
                {tr("Find another lift", "Trouver un autre bloc")} →
              </Link>
            ) : (
              <a className="btn" href="#agent">
                {judge
                  ? tr("Run a check with your agent", "Lancer une vérification avec votre agent")
                  : tr("Connect your agent", "Connecter votre agent")} ↓
              </a>
            )}
            {done && (
              <Link href={path + (judge ? "lift/" : "judge/")}>
                {judge ? t.liftLayer : t.judgeLayer} →
              </Link>
            )}
          </div>
        </div>
        <aside>
          <div>
            {blocked ? (
              <span className={"status " + statusClass(status)}>
                {c.blockStatus[status] ?? status}
              </span>
            ) : (
              <strong className={held ? "status progress" : lifted ? "taskState logic-complete" : "taskState"}>
                {unknown
                  ? tr("Awaiting live status", "En attente du statut")
                  : pendingPr
                    ? tr("In review", "En révision")
                  : held
                    ? t.claimedPill
                    : lifted
                      ? tr("✓ Logic lifted", "✓ Logique formalisée")
                      : judge
                        ? tr("Open for review", "Vérification ouverte")
                        : proof ? tr("Layer 3 integration open", "Intégration de couche 3 libre")
                        : dict[lang].design.liftUnclaimed}
              </strong>
            )}
            {lift && done && <p>✓ {dict[lang].design.stageProse}</p>}
            {proof && <p><a href={meaningTaskHref(id)}>{reuseLabel(proof, lang)} →</a></p>}
            {sources.length > 0 && (
              <details>
                <summary>{tr("Existing Lean proofs", "Preuves Lean existantes")}</summary>
                {sources.map(source => (
                  <p key={source.href} style={{ overflowWrap: "anywhere" }}>
                    <a href={source.href}>{source.name} ↗</a>
                  </p>
                ))}
              </details>
            )}
            {lifted && liftRec?.liftPr && <PrBadge n={liftRec.liftPr} />}
            {held && held.pr && <PrBadge n={held.pr} />}
          </div>
          <div className="blockMetrics">
            <span>
              <b>{rulesByBlock[id] ?? blockRulesCount(b) ?? "—"}</b>
              {tr("Rules", "Règles")}
            </span>
            {judge && blocked && (
              <span>
                <b>{checks}</b>
                {tr("Checks recorded", "Vérifications")}
              </span>
            )}
          </div>
          {b.holder && (
            <div>
              {done ? (lift ? tr("Layer 2 rules by", "Règles de couche 2 par") : tr("Written by", "Rédaction")) : t.holder}
              <HolderLink holder={b.holder} avatar />
            </div>
          )}
          {lifted && liftRec?.lifter && (
            <div>
              {tr("Lifted by", "Formalisation")}
              <HolderLink holder={liftRec.lifter} avatar />
            </div>
          )}
          {held && (
            <div>
              {t.claimedPill}
              <HolderLink holder={held.claimant} avatar />
              {issue && <a href={issue}>#{held.issue}</a>}
            </div>
          )}
          {judge && last && (
            <div>
              {tr("Latest review", "Dernière vérification")}
              {last.judge && <HolderLink holder={last.judge} avatar />}
              {last.pr && <PrBadge n={last.pr} />}
            </div>
          )}
          {showBrief && (
            <div>
              {judge
                ? tr(
                    "No claim needed · 25 points per check",
                    "Sans réservation · 25 points par vérification",
                  )
                : tr("75 points on merge", "75 points à la fusion")}
            </div>
          )}
        </aside>
      </header>
      {blocked ? (
        <p className="taskNotice">{t.notOpenLine} <Link href={path}>{tr("Prerequisite · Complete Rules", "Prérequis · Terminer les règles")} →</Link></p>
      ) : unknown ? (
        <p className="taskNotice">
          {tr(
            "Check the latest lift status on GitHub before starting.",
            "Consultez le statut de la formalisation sur GitHub avant de commencer.",
          )}
        </p>
      ) : lifted ? (
        <div className="taskNotice">
          <strong>{tr("✓ Completed", "✓ Terminé")}</strong>
          <p>{intro}</p>
          <Link href="/#layer3">{t.liftOpenList} →</Link>
        </div>
      ) : pendingPr ? (
        <p className="taskNotice">
          {tr("This lift is reserved while its pull request is open.", "Cette formalisation est réservée tant que sa demande de fusion est ouverte.")}
        </p>
      ) : held ? (
        <div className="taskNotice">
          <p>{t.liftTakenLine}</p>
          <details>
            <summary>{t.revealShowPrompt}</summary>
            {prompt}
            <p>{t.claimCheckLine}</p>
          </details>
          <ReleaseClaim
            text={
              issue
                ? fill(t.releasePrompt, {
                    name: title + " (" + id + ")",
                    url: issue,
                  })
                : fill(t.releasePromptNoUrl, {
                    name: title + " (" + id + ")",
                    page: siteConfig.domain + path + "lift/",
                  })
            }
          />
        </div>
      ) : (
        <section className="agentStart" id="agent">
          <div>
            <h2>{tr("Start with your agent", "Démarrer avec votre agent")}</h2>
            {proof && <p>{intro}</p>}
            {judge && (
              <div className="agentReviews">
                <strong>{checkProgress(checks, lang)}</strong>
                <ReviewModels block={b} count={checks} />
              </div>
            )}
            <p>
              {judge && checks > 0
                ? tr(
                    "Choose a different model family if you can, then paste this line into your agent.",
                    "Si possible, choisissez une autre famille de modèles, puis collez cette ligne dans votre agent.",
                  )
                : tr(
                    "Copy this line into your coding agent.",
                    "Collez cette ligne dans votre agent de programmation.",
                  )}
            </p>
          </div>
          {prompt}
        </section>
      )}
      {showBrief && (
        <section className="blockChecks">
          <div>
            <h2>
              {judge
                ? tr("What your agent checks", "Vérifications de votre agent")
                : tr(
                    "How your agent encodes the rules",
                    "Comment votre agent formalise les règles",
                  )}
            </h2>
            <ol>
              {steps.map((step, i) => (
                <li key={i}>
                  {step
                    .split("`")
                    .map((s, j) => (j % 2 ? <code key={j}>{s}</code> : s))}
                </li>
              ))}
            </ol>
          </div>
          <aside>
            <h3>{tr("Your agent’s task", "Tâche de votre agent")}</h3>
            <p>{proof ? tr("Check which conditions each proof covers before claiming this lift.", "Vérifiez les conditions couvertes par chaque preuve avant de réserver cette tâche.") : intro}</p>
            <a href={inlineBrief ? "#instructions" : briefUrl}>
              {tr("Read the full brief", "Lire les consignes")} ↗
            </a>
          </aside>
        </section>
      )}
      {showBrief && (
        <details id="instructions" open={registryBlock ? true : undefined}>
          <summary>
            {tr("Full agent instructions", "Consignes complètes pour l’agent")}
          </summary>
          <pre className="brief">{brief}</pre>
        </details>
      )}
      {judge && <BlockActivity id={id} />}
      <div className="blockActions">
        <Link href={path}>{t.backToBlock}</Link>
        <Link href="/contribute/">{t.backDesk}</Link>
        <Link href="/report/">{t.reportFlaw}</Link>
      </div>
    </div>
  );
}
