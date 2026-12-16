"use client";

import Link from "next/link";
import CopyBox from "@/components/CopyBox";
import HolderLink from "@/components/HolderLink";
import PrBadge from "@/components/PrBadge";
import { useLanguage } from "@/components/LanguageProvider";
import type { Block } from "@/lib/claims";
import { blockRulesCount } from "@/lib/data";
import { actLabel, blockTitle } from "@/lib/i18n";
import { meaning, meaningPrompt, meaningQueueHref, repo } from "@/lib/meaning";
import { useSiteData } from "@/lib/site-data";

export default function MeaningTaskView({ id, registryBlock }: { id: string; registryBlock?: Block }) {
  const { lang } = useLanguage();
  const live = useSiteData();
  const block = registryBlock ?? live.blocks.find(entry => entry.id === id);
  const tr = (en: string, fr: string) => lang === "fr" ? fr : en;
  const title = blockTitle(id, block?.title ?? id, lang);
  const claim = live.meaningClaims?.[id];
  const { blocks, url } = meaning();
  const proof = blocks[id];
  const verified = proof?.verified ?? 0;
  const rules = proof?.encoded ?? live.rulesByBlock[id] ?? (block ? blockRulesCount(block) : 0);
  const complete = rules > 0 && verified === rules;
  const eligible = block?.status === "done";
  const review = complete || Boolean(claim?.pr);
  const status = !eligible ? tr("Waiting for rules", "En attente des règles")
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
            <Link href={meaningQueueHref}>← {tr("Layer 4 · Meaning", "Couche 4 · Sens")}</Link>
          </p>
          <h1>{tr("Verify the meaning", "Vérifier le sens")}</h1>
          <h2>{title}</h2>
          {block && <p>{actLabel(block.act, lang)}{block.scope && " · " + block.scope}</p>}
          <p>{tr(
            "Semantica checks whether a rule matches a stated interpretation of the law. Each proof covers the conditions it names.",
            "Semantica vérifie si une règle correspond à une interprétation donnée de la loi. Chaque preuve se limite aux conditions indiquées.",
          )}</p>
          <div className="blockActions">
            {block && <Link href={`/b/${id}/`}>{tr("View block", "Voir le bloc")} →</Link>}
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
      {eligible ? (
        <>
          <section id="agent" className="agentStart" aria-labelledby="meaning-agent-title">
            <div>
              <h2 id="meaning-agent-title">{tr("Run the task", "Lancer la tâche")}</h2>
              <p>{review
                ? tr("Ask your agent to review the recorded proofs.", "Demandez à votre agent de vérifier les preuves enregistrées.")
                : tr(
                  "Paste this prompt into your coding agent. It checks availability, claims or resumes this block and submits the proofs for review.",
                  "Collez cette consigne dans votre agent. Il vérifie la disponibilité, réserve ou reprend ce bloc et soumet les preuves à la révision.",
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
      ) : (
        <p>{tr(
          "The rules must be encoded before the Meaning task opens.",
          "Les règles doivent être encodées avant l’ouverture de la tâche de vérification du sens.",
        )}</p>
      )}
    </div>
  );
}
