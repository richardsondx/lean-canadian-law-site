"use client";
import files from "@/data/rule-files.json";
import { useState } from "react";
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
  displayStatus,
  pictureStage,
  liftClaimFor,
  liftRecordFor,
} from "@/lib/site-data";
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
  const b =
    blocks.find((x) => x.id === id) ?? bakedBlocks.find((x) => x.id === id)!;
  const claimWaiting =
    live.submissions.claims.find((cl) => cl.block === b.id) ?? null;
  let claimText: string;
  if (b.status === "done") claimText = t.claimDone;
  else if (b.status === "claimed" || b.status === "in-review" || claimWaiting)
    claimText = t.claimHeldPrefix + t.reasonOpenIssue;
  else if (leaseState(b, "2026-12-09") === "active")
    claimText = t.claimHeldPrefix + t.reasonActiveLease;
  else claimText = t.claimFree;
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
  const count = live.rulesByBlock[b.id] ?? rulesCount(b);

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
  const [copied, setCopied] = useState(false);
  const tr = (en: string, fr: string) => (lang === "fr" ? fr : en);
  const status = displayStatus(b, live.claimsByBlock);
  const pr = claimWaiting?.pr ?? live.prsByBlock?.[b.id];
  const lifted = liftStage !== "prose-encoded";
  const code = b.act.match(/\(([^()]+)\)$/)?.[1];
  const template = [
    title + " (" + id + ")",
    ...t.evidence.map((label) => "- " + label + " — "),
  ].join("\n");
  const date = (v: string) =>
    new Date(v + "T12:00:00").toLocaleDateString(lang + "-CA", {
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
              {c.blockStatus[status] ?? status}
            </span>
            {pr && <PrBadge n={pr} />}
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
                  leaseState(b, live.generatedAt?.slice(0, 10) || b.claimedOn)
                ]
              }
            </div>
          )}
        </aside>
      </header>
      {releaseText && <ReleaseClaim text={releaseText} />}
      <div className="blockTasks">
        {isDone ? (
          <>
            <div>
              <p className="kicker">{t.judgeLayer}</p>
              <h2>
                <Link href={`/b/${id}/judge`}>
                  {tr("Review the rules", "Vérifier les règles")} →
                </Link>
              </h2>
              <p>
                {tr(
                  "Compare the Lean rules with the Act. You can review this block without claiming it.",
                  "Comparez les règles Lean au texte de loi. Aucune réservation nécessaire.",
                )}
              </p>
            </div>
            <div>
              <p className="kicker">{t.liftLayer}</p>
              <h2>
                <Link href={`/b/${id}/lift`}>
                  {lifted
                    ? tr("View the logic", "Voir la logique")
                    : tr("Encode the logic", "Formaliser la logique")}{" "}
                  →
                </Link>
              </h2>
              {lifted ? (
                <div className="blockActions">
                  <strong>✓ {tr("Logic lifted", "Logique formalisée")}</strong>
                  {liftRec?.lifter && (
                    <HolderLink holder={liftRec.lifter} avatar />
                  )}
                  {liftRec?.liftPr && <PrBadge n={liftRec.liftPr} />}
                </div>
              ) : (
                <p>
                  {tr(
                    "Turn written conditions into predicates Lean can evaluate.",
                    "Traduisez les conditions en prédicats que Lean peut évaluer.",
                  )}{" "}
                  {liftClaim
                    ? fill(t.rowLiftClaimed, { name: "@" + liftClaim.claimant })
                    : t.rowLiftOpen}
                </p>
              )}
            </div>
          </>
        ) : (
          <div>
            <p className="kicker">{t.writeLayer}</p>
            <h2>
              <Link href={`/b/${id}/write`}>
                {tr("Write the rules", "Rédiger les règles")} →
              </Link>
            </h2>
            <p>{claimText}</p>
          </div>
        )}
      </div>
      {isDone && liftClaim && (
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

      <section className="blockChecks" id="checks">
        <div>
          <h2>{t.checksH2}</h2>
          <ol>
            {t.checks.map((s, i) => (
              <li key={i}>
                {s
                  .split("`")
                  .map((part, n) =>
                    n % 2 ? <code key={n}>{part}</code> : part,
                  )}
              </li>
            ))}
          </ol>
        </div>
        <aside>
          <h3>
            {tr(
              "Include in your pull request",
              "À joindre à la demande de fusion",
            )}
          </h3>
          <p>{title} ({id})</p>
          <ul>
            {t.evidence.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
          <button
            className="btn"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(template);
                setCopied(true);
                setTimeout(() => setCopied(false), 2000);
              } catch {
                window.prompt(
                  tr("Copy template", "Copier le modèle"),
                  template,
                );
              }
            }}
          >
            {copied
              ? tr("Copied", "Copié")
              : tr("Copy PR template", "Copier le modèle")}
          </button>
        </aside>
      </section>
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
