"use client";

import inventory from "@/data/review-1821.json";
import CopyBox from "@/components/CopyBox";
import HolderLink from "@/components/HolderLink";
import PrBadge from "@/components/PrBadge";
import { useLanguage } from "@/components/LanguageProvider";
import type { Block } from "@/lib/claims";
import { blockRulesCount } from "@/lib/data";
import { actLabel, blockTitle } from "@/lib/i18n";
import CoverageStatus from "@/components/CoverageStatus";
import { meaningBlocker } from "@/lib/federal-gates";
import { meaning, partialQueue, meaningTaskHref, meaningPrompt, meaningQueueHref, repo } from "@/lib/meaning";
import { useSiteData } from "@/lib/site-data";

export default function MeaningTaskView({ id, registryBlock }: { id: string; registryBlock?: Block }) {
  const { lang } = useLanguage();
  const live = useSiteData();
  const block = registryBlock ?? live.blocks.find(entry => entry.id === id);
  const tr = (en: string, fr: string) => lang === "fr" ? fr : en;
  const title = blockTitle(id, block?.title ?? id, lang);
  const claim = live.meaningClaims?.[id];
  const pending = live.pendingReview && inventory.meaning.includes(id);
  const { blocks, url } = live.meaningCoverage ?? meaning();
  const proof = blocks[id];
  const verified = proof?.verified ?? 0;
  const rules = proof?.encoded ?? live.rulesByBlock[id] ?? (block ? blockRulesCount(block) : 0);
  const complete = rules > 0 && verified === rules;
  const prerequisite = meaningBlocker(block?.status, live.federalPicture.blockStages[id], claim, verified);
  const eligible = !prerequisite;
  const next = !claim && !verified && eligible ? partialQueue(live.blocks, blocks, live.meaningClaims)[0]?.block : undefined;
  const review = complete || Boolean(claim?.pr);
  const status = !eligible ? tr("Locked", "Verrouillé")
    : complete ? tr("Complete", "Terminé")
    : claim?.pr ? tr("In review", "En révision")
    : claim ? tr("Claimed", "Réservé")
    : verified > 0 ? tr("Partial", "Partiel")
    : tr("Unclaimed", "Libre");

  return (
    <div className="wrap blockPage taskPage">
      <header className="blockHero">
        <div>
          <p className="blockCrumb">
            <a href={meaningQueueHref}>← {tr("Layer 4 · Meaning", "Couche 4 · Sens")}</a>
          </p>
          <h1>{tr("Verify the meaning", "Vérifier le sens")}</h1>
          <h2>{title}</h2>
          {block && <p>{actLabel(block.act, lang)}{block.scope && " · " + block.scope}</p>}
          <p>{tr(
            "Semantica checks whether a rule matches a stated interpretation of the law. Each proof covers the conditions it names.",
            "Semantica vérifie si une règle correspond à une interprétation donnée de la loi. Chaque preuve se limite aux conditions indiquées.",
          )}</p>
          <div className="blockActions">
            {block && <a href={`/b/${id}/`}>{tr("View block", "Voir le bloc")} →</a>}
            <a href={url}>{tr("Proof coverage", "Couverture des preuves")} ↗</a>
          </div>
        </div>
        <aside aria-label={tr("Task status", "État de la tâche")}>
          <div><strong>{status}</strong></div>
          <div>
            {tr("Rules verified", "Règles vérifiées")}
            <strong>{verified} / {rules || "—"}</strong>
          </div>
          {claim && (
            <div>
              <HolderLink holder={claim.claimant} avatar />
              {claim.issue && <a href={`${repo}/issues/${claim.issue}`}>#{claim.issue}</a>}
              {claim.pr && <PrBadge n={claim.pr} />}
            </div>
          )}
        </aside>
      </header>
      <CoverageStatus />
      {pending && !complete ? (
        <section className="agentStart">
          <p>{tr("This task is reserved while its pull request is open.", "Cette tâche est réservée tant que sa demande de fusion est ouverte.")}</p>
          <a className="btn" href={`${repo}/pull/1821`}>{tr("View pull request", "Voir la demande de fusion")} ↗</a>
        </section>
      ) : prerequisite ? (
        <section className="agentStart">
          <h2>{tr("Prerequisite", "Prérequis")}</h2>
          <a className="btn" href={"/b/" + id + (prerequisite === "logic" ? "/lift/" : "/")}>
            {prerequisite === "logic" ? tr("Complete Logic", "Terminer la logique") : tr("Complete Rules", "Terminer les règles")} →
          </a>
        </section>
      ) : !live.meaningCoverage ? null : next ? (
        <section className="agentStart">
          <div>
            <h2>{tr("Finish a partial block first", "Terminez d’abord un bloc partiel")}</h2>
            <p>{tr("This block has no proofs yet. Start with the available block closest to completion.",
              "Ce bloc ne contient encore aucune preuve. Commencez par le bloc libre le plus près d’être terminé.")}</p>
          </div>
          <a className="btn" href={meaningTaskHref(next.id)}>{blockTitle(next.id, next.title, lang)} →</a>
        </section>
      ) : (
        <>
          <section id="agent" className="agentStart" aria-labelledby="meaning-agent-title">
            <div>
              <h2 id="meaning-agent-title">{tr("Run the task", "Lancer la tâche")}</h2>
              <p>{review
                ? tr("Ask your agent to review the recorded proofs.", "Demandez à votre agent de vérifier les preuves enregistrées.")
                : tr(
                  "Paste this prompt into your coding agent. It claims or resumes this block and works through every remaining rule. If blocked, it lists the unfinished rules and keeps the claim open.",
                  "Collez cette consigne dans votre agent. Il réserve ou reprend ce bloc et traite chaque règle restante. En cas de blocage, il indique les règles à terminer et conserve la réservation.",
                )}</p>
            </div>
            <CopyBox text={meaningPrompt(id, review ? "review" : "work", lang)} buttonLabel={tr("Copy prompt", "Copier la consigne")} />
          </section>
          {(!complete || claim) && (
            <details>
              <summary>{tr("Release my claim", "Libérer ma réservation")}</summary>
              <CopyBox text={meaningPrompt(id, "release", lang)} buttonLabel={tr("Copy release prompt", "Copier la consigne de libération")} />
            </details>
          )}
        </>
      )}
    </div>
  );
}
