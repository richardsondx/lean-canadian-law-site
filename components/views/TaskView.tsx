"use client";
import Link from "next/link";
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
  pictureStage,
  liftClaimFor,
  liftRecordFor,
  displayStatus,
} from "@/lib/site-data";
import { leaseState } from "@/lib/claims";
import { blockBrief, liftBrief } from "@/lib/briefs";
import { dict, fill, blockTitle, actLabel } from "@/lib/i18n";

// One task per page: a block's Judge page, Lift page, or Write page
// shows only that task. Layer and task name, what the work is, claim
// needed or not, points, the task's own status, and its own copy box
// pointing at its own brief. A claimed lift names the claimant and
// offers no new claim copy.
export default function TaskView({
  id,
  task,
}: {
  id: string;
  task: "lift" | "judge" | "write";
}) {
  const { lang } = useLanguage();
  const t = dict[lang].block;
  const c = dict[lang].common;
  const live = useSiteData();
  const blocks = live.blocks;
  const b =
    blocks.find((x) => x.id === id) ?? bakedBlocks.find((x) => x.id === id)!;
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
  const claimWaiting =
    live.submissions.claims.find((cl) => cl.block === b.id) ?? null;
  let claimText: string;
  if (b.status === "claimed" || b.status === "in-review" || claimWaiting)
    claimText = t.claimHeldPrefix + t.reasonOpenIssue;
  else if (
    leaseState(b, live.generatedAt?.slice(0, 10) || b.updated) === "active"
  )
    claimText = t.claimHeldPrefix + t.reasonActiveLease;
  else claimText = t.claimFree;

  const tr = (en: string, fr: string) => (lang === "fr" ? fr : en);
  const lift = task === "lift",
    judge = task === "judge";
  const path = "/b/" + id + "/";
  const repo = "https://github.com/richardsondx/lean-canadian-law";
  const briefUrl = siteConfig.domain + path + (lift ? "lift.txt" : "agent.txt");
  const done = b.status === "done";
  const blocked = !done && (judge || lift);
  const written = task === "write" && done;
  const lifted = lift && done && liftStage !== "prose-encoded";
  const unknown = lift && done && !lifted && !live.generatedAt;
  const held = lift && done && liftClaim;
  const status = displayStatus(b, live.claimsByBlock);
  const history = live.judgingHistory[id] ?? [];
  const last = history[history.length - 1];
  const layer = lift ? t.liftLayer : judge ? t.judgeLayer : t.writeLayer;
  const heading = unknown
    ? tr("Logic in Lean", "Logique en Lean")
    : judge
      ? tr("Review the rules", "Vérifier les règles")
      : lift
        ? lifted
          ? tr("Logic in Lean", "Logique en Lean")
          : tr("Encode the logic", "Formaliser la logique")
        : tr("Write the rules", "Rédiger les règles");
  const intro = judge
    ? tr(
        "Compare each rule with the Act in English and French. Record any differences in a separate review.",
        "Comparez chaque règle aux versions anglaise et française de la loi. Consignez les écarts dans une vérification indépendante.",
      )
    : lifted
      ? tr(
          "The conditions in this block now have a typed representation in Lean. Explore the changes or review the original rules.",
          "Les conditions de ce bloc sont maintenant formalisées en Lean. Consultez les modifications ou vérifiez les règles originales.",
        )
      : lift
        ? tr(
            "Turn written conditions into tests Lean can evaluate. Keep the original rules intact.",
            "Transformez les conditions écrites en tests que Lean peut évaluer. Conservez les règles originales.",
          )
        : t.writeWhat;
  const steps = judge
    ? [
        tr(
          "Gather both versions of the Act, the definitions and any rules that take precedence.",
          "Rassemblez les deux versions de la loi, les définitions et les règles qui ont priorité.",
        ),
        tr(
          "Check each rule against the source and run the test cases. Use a different model family from the author’s if possible.",
          "Comparez chaque règle à la source et exécutez les tests. Si possible, utilisez une autre famille de modèles que celle de l’auteur.",
        ),
        tr("File the verdicts in", "Déposez les verdicts dans") +
          " `verifications/" +
          id +
          "/`. " +
          tr(
            "Submit fixes separately.",
            "Soumettez les corrections séparément.",
          ),
      ]
    : lift
      ? [
          tr(
            "Check open issues before claiming",
            "Vérifiez les tickets ouverts avant de réserver",
          ) +
            " `Lift: " +
            id +
            "`. " +
            tr(
              "Name your agent and model family.",
              "Indiquez votre agent et sa famille de modèles.",
            ),
          tr(
            "Represent each condition with typed values and predicates. Identify any conditions you can’t encode and explain why.",
            "Représentez chaque condition par des valeurs typées et des prédicats. Signalez et expliquez toute lacune.",
          ),
          tr(
            "Include the claim, counts, gaps, second reading and check results in your pull request.",
            "Joignez la réservation, les décomptes, les lacunes, la relecture et les résultats des tests à la demande de fusion.",
          ),
        ]
      : [t.writeClaim, t.writeWhat, t.writeProduces];
  const issue = held && held.issue ? repo + "/issues/" + held.issue : null;
  const prompt = <CopyBox text={`Read ${briefUrl} and follow it.`} />;
  const showBrief = !blocked && !written && !unknown;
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
              <Link className="btn" href={path + "write/"}>
                {t.notOpenLink} →
              </Link>
            ) : lifted && liftRec?.liftPr ? (
              <a
                className="btn"
                href={repo + "/pull/" + liftRec.liftPr + "/files"}
              >
                {tr("View code changes", "Voir les modifications")} ↗
              </a>
            ) : written ? (
              <Link className="btn" href={path + "judge/"}>
                {t.writeDoneLink} →
              </Link>
            ) : held || lifted ? (
              <Link className="btn" href="/#layer3">
                {tr("Find another lift", "Trouver un autre bloc")} →
              </Link>
            ) : (
              <a className="btn" href="#agent">
                {tr("Connect your agent", "Connecter votre agent")} ↓
              </a>
            )}
            {done && !written && (
              <Link href={path + (judge ? "lift/" : "judge/")}>
                {judge ? t.liftLayer : t.judgeLayer} →
              </Link>
            )}
          </div>
        </div>
        <aside>
          <div>
            {blocked || task === "write" ? (
              <span className={"status " + statusClass(status)}>
                {c.blockStatus[status] ?? status}
              </span>
            ) : (
              <strong className={held ? "status progress" : "taskState"}>
                {unknown
                  ? tr("Awaiting live status", "En attente du statut")
                  : held
                    ? t.claimedPill
                    : lifted
                      ? tr("✓ Logic lifted", "✓ Logique formalisée")
                      : judge
                        ? tr("Open for review", "Vérification ouverte")
                        : tr("Claim required", "Réservation requise")}
              </strong>
            )}
            {lifted && liftRec?.liftPr && <PrBadge n={liftRec.liftPr} />}
            {held && held.pr && <PrBadge n={held.pr} />}
          </div>
          <div className="blockMetrics">
            <span>
              <b>{live.rulesByBlock[id] ?? blockRulesCount(b) ?? "—"}</b>
              {tr("Rules", "Règles")}
            </span>
            <span>
              <b>
                {live.judgingHistory[id]?.length ??
                  b.verifications?.length ??
                  0}
              </b>
              {tr("Checks recorded", "Vérifications")}
            </span>
          </div>
          {b.holder && (
            <div>
              {done ? tr("Written by", "Rédaction") : t.holder}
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
          {showBrief && !lifted && (
            <div>
              {judge
                ? tr(
                    "No claim needed · 25 points per check",
                    "Sans réservation · 25 points par vérification",
                  )
                : lift
                  ? tr("75 points on merge", "75 points à la fusion")
                  : t.pointsWrite}
            </div>
          )}
        </aside>
      </header>
      {blocked || written ? (
        <p className="taskNotice">{blocked ? t.notOpenLine : t.claimDone}</p>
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
            <p>
              {tr(
                "Copy this line into your coding agent.",
                "Collez cette ligne dans votre agent de programmation.",
              )}
            </p>
            {task === "write" && <p>{claimText}</p>}
          </div>
          {prompt}
        </section>
      )}
      {showBrief && !lifted && (
        <section className="blockChecks">
          <div>
            <h2>
              {judge
                ? tr("What to check", "Points à vérifier")
                : lift
                  ? tr("From text to logic", "Du texte à la logique")
                  : heading}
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
            <h3>{tr("Your task", "Votre tâche")}</h3>
            <p>{intro}</p>
            <a href={briefUrl}>
              {tr("Read the full brief", "Lire les consignes")} ↗
            </a>
          </aside>
        </section>
      )}
      {showBrief && (
        <details>
          <summary>
            {lifted
              ? tr(
                  "Original lift instructions",
                  "Consignes initiales de formalisation",
                )
              : tr(
                  "Full agent instructions",
                  "Consignes complètes pour l’agent",
                )}
          </summary>
          <pre className="brief">{lift ? liftBrief(b) : blockBrief(b)}</pre>
        </details>
      )}
      <BlockActivity id={id} />
      <div className="blockActions">
        <Link href={path}>{t.backToBlock}</Link>
        <Link href="/contribute/">{t.backDesk}</Link>
        <Link href="/report/">{t.reportFlaw}</Link>
      </div>
    </div>
  );
}
