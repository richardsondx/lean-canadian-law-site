"use client";
import { displayDate, torontoDay } from "@/lib/toronto.mjs";
import type { Block } from "@/lib/claims";
import files from "@/data/rule-files.json";
import { LawHistory } from "@/components/LawHistory";
import { rulesBlocker } from "@/lib/federal-gates";
import CopyBox from "@/components/CopyBox";
import { blockBrief, liftBrief } from "@/lib/briefs";
import { proofForLift, reuseLabel, integrationLabel } from "@/lib/lift";
import { meaningTaskHref } from "@/lib/meaning";
import Link from "next/link";
import { useLanguage } from "@/components/LanguageProvider";
import {
  blocks as bakedBlocks,
  statusClass,
  rulesCount,
  mergeBlockContributors,
  siteConfig,
} from "@/lib/data";
import {
  useSiteData,
  liveRulesBlock,
  displayStatus,
  pictureStage,
  liftClaimFor,
  liftRecordFor,
} from "@/lib/site-data";
import { statementHash, leaseState } from "@/lib/claims";
import { dict, fill, blockTitle, actLabel } from "@/lib/i18n";
import HolderLink from "@/components/HolderLink";
import ReleaseClaim from "@/components/ReleaseClaim";
import { coveragePr } from "@/lib/coverage-pr";
import PrBadge from "@/components/PrBadge";
import BlockActivity from "@/components/BlockActivity";
export default function BlockView({ id, registryBlock }: { id: string; registryBlock?: Block }) {
  const { lang } = useLanguage();
  const t = dict[lang].block;
  const c = dict[lang].common;
  // Status, holder, checks and contributors all come from the live
  // site-data JSON, the same source the home page cards read. The
  // baked entry is only the starting point before the JSON arrives.
  const live = useSiteData();
  const { blocks, rulesByBlock } = live.liveRules ?? live;
  const b = liveRulesBlock(live, id, registryBlock)
    ?? registryBlock ?? blocks.find((x) => x.id === id) ?? bakedBlocks.find((x) => x.id === id)!;
  const claimWaiting =
    live.submissions.claims.find((cl) => cl.block === b.id) ?? null;
  const title = blockTitle(b.id, b.title, lang);
  const heldClaim = claimWaiting ?? null;
  const releaseText =
    heldClaim || b.status === "claimed" || b.status === "in-review"
      ? heldClaim?.url
        ? fill(t.releasePrompt, {
            name: `${title} (${b.id})`,
            url: heldClaim.url,
          })
        : fill(t.releasePromptNoUrl, {
            name: `${title} (${b.id})`,
            page: `https://law.nshipyard.com/b/${b.id}`,
          })
      : null;
  const isDone = b.status === "done";
  const count = rulesByBlock[b.id] ?? rulesCount(b);

  const deps = (b.dependsOn ?? []).flatMap((id) => {
    const x = blocks.find((y) => y.id === id);
    return x ? [x] : [];
  });
  const neededBy = blocks.filter(
    (x) => x.id !== b.id && (x.dependsOn ?? []).includes(b.id),
  );
  const contributors = mergeBlockContributors(
    b,
    live.contributorsByBlock[b.id] ?? [],
  );
  const liftStage = isDone
    ? pictureStage(live.federalPicture, b.id)
    : "prose-encoded";
  const liftClaim =
    isDone && liftStage === "prose-encoded"
      ? liftClaimFor(live.federalPicture, b.id)
      : null;
  const liftRec = isDone ? liftRecordFor(live.federalPicture, b.id) : null;
  // The lifter belongs on this block's people list, with the lifter
  // role, the same way the lift cards name them. A lift claimant who
  // is not otherwise recorded joins as the claimant.
  if (liftRec?.lifter) {
    const ex = contributors.find((p) => p.github === liftRec.lifter);
    if (ex) {
      if (!ex.role) ex.role = "lifter";
    } else
      contributors.push({
        github: liftRec.lifter,
        role: "lifter",
        credit: null,
        avatar: `https://github.com/${liftRec.lifter}.png?size=64`,
      });
  }
  if (liftClaim && !contributors.some((p) => p.github === liftClaim.claimant)) {
    contributors.push({
      github: liftClaim.claimant,
      role: "claimant",
      credit: null,
      avatar: `https://github.com/${liftClaim.claimant}.png?size=64`,
    });
  }
  const pageUrl = `${siteConfig.domain}/b/${b.id}`;
  const liftIssueUrl = liftClaim?.issue
    ? `https://github.com/richardsondx/lean-canadian-law/issues/${liftClaim.issue}`
    : pageUrl;
  // This block's open pull requests that are ready for review. Drafts
  // stay off the list: they cannot be merged yet, and the submissions
  // page keeps the full record.
  const relatedPrs = live.submissions.open.filter(
    (p) => p.block === b.id && !p.draft,
  );

  const tr = (en: string, fr: string) => (lang === "fr" ? fr : en);
  const status = displayStatus(b, live.claimsByBlock);
  const { n: pr, check } = coveragePr(live, b);
  const proof = proofForLift(live, id);
  const lifted = liftStage !== "prose-encoded";
  const code = b.act.match(/\(([^()]+)\)$/)?.[1];
  // Give queued independent reviews priority over an available lift.
  const queued = live.judgeQueue.some(
    (item) => item.kind === "block" && item.id === id,
  );
  const inLogicRegistry = live.blocks.some((block) => block.id === id && block.status === "done");
  const needsLift =
    isDone && inLogicRegistry && live.generatedAt && !queued && !lifted && !liftClaim;
  const taken =
    !isDone &&
    (status !== "unclaimed" ||
      leaseState(b, torontoDay(live.generatedAt) || b.updated) === "active");
  const prerequisite = !taken && rulesBlocker(b, blocks, live.claimsByBlock);
  const briefUrl = pageUrl + (needsLift ? "/lift.txt" : "/agent.txt");
  const prompt = registryBlock || (isDone && !needsLift)
    ? (taken ? "Verify the GitHub claim first. If it is not mine, draft a waitlist request and stop.\n\n" : "") +
      (needsLift ? liftBrief(b) : blockBrief(b))
    : taken
    ? `Read ${briefUrl} and verify the GitHub claim. If it’s mine, continue the work. Otherwise draft a waitlist request and stop.`
    : `Read ${briefUrl} and follow it.`;
  const nextTask = taken
    ? tr("Check the claim", "Vérifier la réservation")
    : !isDone
      ? tr("Write the rules", "Rédiger les règles")
      : needsLift
        ? proof ? integrationLabel(lang) : tr("Encode the logic", "Formaliser la logique")
        : tr("Review the rules", "Vérifier les règles");
  const date = (v: string) =>
    displayDate(v, lang + "-CA", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  return (
    <div className="wrap blockPage">
      <header className="blockHero">
        <div>
          <p className="blockCrumb">
            <Link href="/#federal-map">
              {tr("Tasks by Act", "Tâches par loi")}
            </Link>{" "}
            / {id}
          </p>
          <h1>
            {id === "pilot-cc"
              ? tr("Criminal Code pilot", "Projet pilote du Code criminel")
              : title}
          </h1>
          {isDone && <LawHistory code={b.act} blockId={b.id} />}
          <p className="blockScope">
            {id === "pilot-cc"
              ? tr(
                  "14 sections, including three definitions in section 2.",
                  "14 articles, dont trois définitions à l’article 2.",
                )
              : b.scope}
          </p>
          {id === "pilot-cc" && (
            <div className="scopeNumbers">
              {[2, 8, 9, 19, 21, 22, 25, 34, 46, 47, 235, 264, 380, 718].map(
                (n) => (
                  <a
                    key={n}
                    href={`https://laws-lois.justice.gc.ca/${tr("eng/acts", "fra/lois")}/C-46/section-${n}.html`}
                  >
                    § {n}
                  </a>
                ),
              )}
            </div>
          )}
          <div className="blockActions">
            {isDone && files.includes(id) ? (
              <Link className="btn" href={"/library/?block=" + id}>
                {tr(
                  "Open in Interactive Library",
                  "Ouvrir la bibliothèque interactive",
                )}{" "}
                →
              </Link>
            ) : null}
            {code && (
              <a
                href={`https://laws-lois.justice.gc.ca/${tr("eng/acts", "fra/lois")}/${code}/`}
              >
                {actLabel(b.act, lang)} ↗
              </a>
            )}
          </div>
        </div>
        <aside>
          <div>
            <span className={`status ${statusClass(status)}`}>
              {prerequisite ? tr("Locked","Verrouillé") : c.blockStatus[status] ?? status}
            </span>
            {pr && <PrBadge n={pr} check={check} />}
          </div>
          <div className="blockMetrics">
            <span>
              <b>{count ?? "—"}</b>
              {tr("Rules", "Règles")}
            </span>
            <span>
              <b>{b.verifications?.length || 0}</b>
              {tr("Checks recorded", "Vérifications")}
            </span>
          </div>
          {!isDone && claimWaiting && !b.holder && (
            <div>
              <a href={claimWaiting.url}>
                {tr("Claim", "Réservation")} #{claimWaiting.number}
              </a>
              <HolderLink holder={claimWaiting.author} avatar />
            </div>
          )}
          {b.holder && (
            <div>
              <span>{isDone ? tr("Written by", "Rédaction") : t.holder}</span>
              <HolderLink holder={b.holder} avatar />
            </div>
          )}
          {b.claimedOn && (
            <div>
              {tr("Claimed", "Réservé")}
              <time>{date(b.claimedOn)}</time>
            </div>
          )}
          {b.landedOn && (
            <div>
              {tr("Merged", "Intégré")}
              <time>{date(b.landedOn)}</time>
            </div>
          )}
          {!isDone && b.claimedOn && (
            <div>
              {t.leaseState}
              {
                t.lease[
                  leaseState(b, torontoDay(live.generatedAt) || b.claimedOn)
                ]
              }
            </div>
          )}
        </aside>
      </header>
      {prerequisite ? (
        <section className="agentStart">
          <h2>{tr("Prerequisite", "Prérequis")}</h2>
          {prerequisite === "text" || !deps.some(x => x.id === prerequisite)
            ? <p>{tr("Waiting for a verified source or required block.", "En attente de la source ou du bloc requis.")}</p>
            : <Link className="btn" href={"/b/"+prerequisite+"/"}>{deps.find(x=>x.id===prerequisite)?.title} →</Link>}
        </section>
      ) : <section id="agent" className="agentStart">
        <div>
          <h2>{tr("Start with your agent", "Démarrer avec votre agent")}</h2>
          <p>
            <strong>{nextTask}</strong> ·{" "}
            {tr(
              "Paste this prompt into your coding agent.",
              "Collez cette consigne dans votre agent de programmation.",
            )}
          </p>
          {taken && (
            <p>
              {tr(
                "Your agent can resume your work or draft a waitlist request.",
                "Votre agent peut reprendre votre travail ou préparer une demande de mise en attente.",
              )}
            </p>
          )}
          {!isDone && !taken && <p>{t.pointsWrite}</p>}
        </div>
        <CopyBox text={prompt} />
      </section>}
      {releaseText && <ReleaseClaim text={releaseText} />}
      {isDone && (
        <div className="blockTasks">
          <div>
            <p className="kicker">{t.judgeLayer}</p>
            <h2>
              <Link href={`/b/${id}/judge`}>
                {tr("Review the rules", "Vérifier les règles")} →
              </Link>
            </h2>
            <p>
              {tr(
                "Your agent compares the rules with the Act. No claim needed.",
                "Votre agent compare les règles Lean au texte de loi. Aucune réservation nécessaire.",
              )}
            </p>
          </div>
          <div>
            <p className="kicker">{t.liftLayer}</p>
            <h2>
              <Link href={`/b/${id}/lift`}>
                {lifted
                  ? tr("View the logic", "Voir la logique")
                  : proof ? integrationLabel(lang) : tr("Encode the logic", "Formaliser la logique")}{" "}
                →
              </Link>
            </h2>
            {lifted ? (
              <div className="blockActions">
                <strong className="logic-complete">✓ {tr("Logic lifted", "Logique formalisée")}</strong>
                {liftRec?.lifter && (
                  <HolderLink holder={liftRec.lifter} avatar />
                )}
                {liftRec?.liftPr && <PrBadge n={liftRec.liftPr} />}
              </div>
            ) : (
              <p>
                {proof ? tr("Reuse the verified interpretations and connect the matching conditions to the rules.", "Réutilisez les interprétations vérifiées et reliez les conditions correspondantes aux règles.") : tr(
                  "Your agent turns written conditions into tests Lean can run.",
                  "Votre agent traduit les conditions en tests exécutables par Lean.",
                )}{" "}
                {liftClaim
                  ? fill(t.rowLiftClaimed, { name: "@" + liftClaim.claimant })
                  : t.rowLiftOpen}
                {liftClaim?.pr === 1821 && <>{" "}<PrBadge n={liftClaim.pr} /></>}
              </p>
            )}
          </div>
          <div>
            <p className="kicker">{tr("Layer 4 · Meaning", "Couche 4 · Sens")}</p>
            <h2>
              <a href={meaningTaskHref(id)}>
                {proof && proof.verified === proof.encoded ? tr("✓ Meaning complete", "✓ Sens vérifié") : tr("Verify the meaning", "Vérifier le sens")} →
              </a>
            </h2>
            <p>{proof ? reuseLabel(proof, lang) : tr(
              "Your agent checks a stated interpretation against both versions of the Act.",
              "Votre agent vérifie une interprétation donnée à partir des deux versions de la loi.",
            )}</p>
          </div>
        </div>
      )}
      {isDone && liftClaim && liftClaim.pr !== 1821 && (
        <ReleaseClaim
          text={
            liftClaim.issue
              ? fill(t.releasePrompt, {
                  name: `${title}${t.liftNameSuffix} (${b.id})`,
                  url: liftIssueUrl,
                })
              : fill(t.releasePromptNoUrl, {
                  name: `${title}${t.liftNameSuffix} (${b.id})`,
                  page: `https://law.nshipyard.com/b/${b.id}/lift`,
                })
          }
        />
      )}

      <details>
        <summary>
          {tr("Full agent instructions", "Consignes complètes pour l’agent")} ·{" "}
          {nextTask}
        </summary>
        <pre className="brief">{needsLift ? liftBrief(b) : blockBrief(b)}</pre>
      </details>
      {relatedPrs.length > 0 && (
        <section>
          <h2>{tr("Open pull requests", "Demandes de fusion ouvertes")}</h2>
          {relatedPrs.map((p) => (
            <p key={p.number}>
              <a href={p.url}>
                #{p.number} {p.title}
              </a>{" "}
              · <Link href={"/a/" + p.author}>@{p.author}</Link>
            </p>
          ))}
        </section>
      )}
      <div className="blockPeople">
        {!!contributors.length && (
          <section>
            <h2>{tr("Contributors", "Contributeurs")}</h2>
            {contributors.map((p) => (
              <div key={p.github}>
                <div className="personLine">
                  <HolderLink holder={p.github} avatar />
                  {p.role && <small>{t.roles[p.role]}</small>}
                </div>
                {p.credit && <p>{p.credit[lang]}</p>}
              </div>
            ))}
          </section>
        )}
        <BlockActivity id={id} />
      </div>
      {[deps, neededBy].map(
        (list, i) =>
          list.length > 0 && (
            <details key={i}>
              <summary>
                {i
                  ? tr(
                      "Blocks that use this work",
                      "Blocs qui utilisent ce travail",
                    )
                  : tr("Required blocks", "Blocs requis")}{" "}
                ({list.length})
              </summary>
              {list.map((x) => (
                <Link className="depLine" href={"/b/" + x.id} key={x.id}>
                  {blockTitle(x.id, x.title, lang)}
                  <small>
                    {c.blockStatus[displayStatus(x, live.claimsByBlock)] ??
                      x.status}
                  </small>
                </Link>
              ))}
            </details>
          ),
      )}
      <details>
        <summary>
          {tr(
            "Registry notes and block ID",
            "Notes du registre et identifiant",
          )}
        </summary>
        <p>{b.notes}</p>
        <code>{statementHash(id, b.scope)}</code>
        <p>{t.hashNote}</p>
      </details>
      <div className="blockActions">
        <Link href="/contribute">{t.backDesk}</Link>
        <Link href={"/report/?block=" + id}>{t.reportFlaw}</Link>
      </div>
    </div>
  );
}
