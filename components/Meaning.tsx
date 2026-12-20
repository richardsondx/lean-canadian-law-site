"use client";
import CompletedLayer, { LayerFaces } from "@/components/CompletedLayer";
import { useEffect } from "react";
import { useCivic } from "./Civic";
import BlockCredits from "./BlockCredits";
import { blockRulesCount, mergeBlockContributors } from "@/lib/data";
import CoverageStatus from "@/components/CoverageStatus";
import { meaningBlocker } from "@/lib/federal-gates";
import { meaning, partialQueue, meaningTaskHref, recommendedModels } from "@/lib/meaning";
import { blockTitle, dict } from "@/lib/i18n";

export default function Meaning() {
  const { live, groups, tr, lang, fmt } = useCivic();
  const { blocks, url } = live.meaningCoverage ?? meaning();
  const eligible = live.blocks.filter(b => b.status === "done" || live.meaningClaims?.[b.id] || blocks[b.id]?.verified);
  useEffect(() => {
    if (location.hash !== "#layer4") return;
    const section = document.getElementById("layer4");
    if (!section) return;

    // Live data and fonts resize the task lists above the initial fragment.
    const events = new AbortController();
    const align = () => {
      if (!events.signal.aborted && location.hash === "#layer4")
        section.scrollIntoView({ behavior: "instant", block: "start" });
    };
    const observer = new ResizeObserver(align);
    observer.observe(document.body);
    const stop = () => {
      observer.disconnect();
      events.abort();
    };
    for (const event of ["wheel", "touchstart", "pointerdown", "keydown", "hashchange"])
      window.addEventListener(event, stop, { passive: true, signal: events.signal });
    return stop;
  }, []);
  const full = (key: string) =>
    !!blocks[key]?.encoded && blocks[key].verified === blocks[key].encoded;
  const label = (key: string) =>
    blocks[key]
      ? blocks[key].verified +
        "/" +
        blocks[key].encoded +
        " " +
        tr("rules", "règles")
      : tr("No proof recorded", "Aucune preuve enregistrée");

  type Block = (typeof eligible)[number];
  const state = (b: Block) => {
    if (full(b.id)) return "done";
    if (live.meaningClaims?.[b.id]) return "claimed";
    if (meaningBlocker(b.status, live.federalPicture.blockStages[b.id], false, blocks[b.id]?.verified ?? 0)) return "locked";
    return blocks[b.id]?.verified ? "partial" : "open";
  };
  const names = {
    done: tr("Complete", "Terminé"),
    claimed: tr("Claimed", "Réservé"),
    partial: tr("Partial", "Partiel"),
    locked: tr("Requires Logic", "Logique requise"),
    open: tr("Unclaimed", "Libre"),
  };
  const states = Object.keys(names) as (keyof typeof names)[];
  const counts = (items: Block[]) =>
    states.map((key) => ({
      key,
      n: items.filter((b) => state(b) === key).length,
    }));
  const totals = counts(eligible);
  const queue = live.meaningCoverage ? partialQueue(eligible, blocks, live.meaningClaims) : [];
  const { cardRoles } = dict[lang].home;
  const mergedProofs = new Map(
    live.submissions.mergedRecent
      .filter((pr) => pr.block && /^meaning:/i.test(pr.title))
      .map((pr) => [pr.block, pr] as const)
      .reverse(),
  );
  const creditNames = (b: Block, contributors: { github: string }[]) => [
    live.meaningClaims?.[b.id]?.claimant,
    mergedProofs.get(b.id)?.author,
    ...contributors.map(person => person.github),
    ...(live.judgingHistory[b.id] ?? []).map(record => record.judge),
  ];
  return (
    <section id="layer4" className="meaningSection">
      <p className="layer-label">
        {tr("Layer 4 · Meaning", "Couche 4 · Sens")}
      </p>
      <CompletedLayer
        title={tr("Meaning verified", "Sens vérifié")}
        done={eligible.filter(b => full(b.id)).length}
        total={live.blocks.length}
        credit={<LayerFaces getNames={() => eligible.flatMap(b =>
          creditNames(b, mergeBlockContributors(b, live.contributorsByBlock[b.id] ?? []))
        )} />}
      >
      <div className="card map-panel meaning-panel">
        <CoverageStatus />
        <div className="meaning-heading">
          <p style={{ margin: 0 }}>
            <a href={url}>
              {fmt(eligible.filter((b) => full(b.id)).length)} / {fmt(eligible.length)}{" "}
              {tr("tracked blocks verified", "blocs suivis vérifiés")} ↗
            </a>
            {" · "}
            {tr(
              "A block is complete when every rule has a proof.",
              "Un bloc est terminé lorsque chaque règle a une preuve.",
            )}
            {live.blocks.length > eligible.length && (
              <>{" · "}{fmt(live.blocks.length - eligible.length)} {tr("waiting for rules", "en attente des règles")}</>
            )}
          </p>
          <div className="meaning-models">
            <strong>{tr("Recommended models", "Modèles recommandés")}</strong>
            <span>{recommendedModels.join(" · ")}</span>
          </div>
        </div>
        <div className="segbar" aria-hidden="true" style={{ marginTop: 14 }}>
          {totals.map(({ key, n }) => (
            <span
              key={key}
              className={"seg seg-" + key}
              style={{ width: (n / eligible.length) * 100 + "%" }}
            />
          ))}
        </div>
        <div className="legend">
          {totals.map(({ key, n }) => (
            <span key={key}>
              <i className={"sw sw-" + key} />
              {n} {names[key].toLowerCase()}
            </span>
          ))}
        </div>
        {queue.length > 0 && (
          <div className="act-group">
            <h4>{tr("Finish these blocks first", "Terminez ces blocs en premier")}</h4>
            <ol className="meaning-queue">
              {queue.map(({ block, remaining }) => (
                <li key={block.id}>
                  <a href={meaningTaskHref(block.id)}>{blockTitle(block.id, block.title, lang)}</a>
                  {" · "}{fmt(remaining)} {remaining === 1
                    ? tr("rule left", "règle à vérifier")
                    : tr("rules left", "règles à vérifier")}
                </li>
              ))}
            </ol>
          </div>
        )}
        {groups.map((g) => {
          const items = g.items.filter((b) => eligible.some(x => x.id === b.id));
          if (!items.length) return null;
          return (
            <div className="act-group" key={g.act}>
              <div className="act-head">
                <h4>{g.title}</h4>
                <p className="act-progress">
                  {counts(items)
                    .map(({ key, n }) => names[key] + " " + n)
                    .join(" · ")}
                </p>
              </div>
              <div className="bt-grid">
                {items.map((b) => {
                  const key = state(b);
                  const held = live.meaningClaims?.[b.id];
                  const rules =
                    blocks[b.id]?.encoded ??
                    live.rulesByBlock[b.id] ??
                    blockRulesCount(b);
                  const submitted = held?.pr
                    ? live.submissions.open.find((pr) => pr.number === held.pr)
                    : undefined;
                  const mergedProof = mergedProofs.get(b.id);
                  const contributors = mergeBlockContributors(b, live.contributorsByBlock[b.id] ?? []);
                  const primaryRole = contributors[0]?.role;
                  const role = held
                    ? tr("claimed the Meaning task", "a réservé la tâche de sens")
                    : mergedProof
                      ? tr("contributed proofs", "a contribué aux preuves")
                      : primaryRole ? cardRoles[primaryRole] : null;
                  const inReview = key === "claimed" && !!held?.pr;
                  const style = key === "open" ? "unclaimed" : inReview ? "in-review" : key;
                  const status = inReview
                    ? submitted?.draft ? tr("Draft PR", "Brouillon") : dict[lang].common.blockStatus["in-review"]
                    : names[key];
                  return (
                    <article key={b.id} className={"btile btile-" + style}>
                      <a
                        className="tile-link"
                        href={meaningTaskHref(b.id)}
                      >
                        <span className="btile-name">
                          {blockTitle(b.id, b.title, lang)}
                        </span>
                        <span className="btile-meta">
                          <span
                            className={
                              "status " +
                              (held && key !== "done" ? "progress" : style)
                            }
                          >
                            {status}
                          </span>
                          <span className="btile-count">
                            {rules
                              ? (blocks[b.id]?.verified ?? 0) +
                                "/" +
                                rules +
                                tr(" rules verified", " règles vérifiées")
                              : label(b.id)}
                          </span>
                        </span>
                      </a>
                      <BlockCredits
                        names={creditNames(b, contributors)}
                        pr={held ? held.pr : mergedProof?.number}
                        role={role}
                      />
                    </article>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
      </CompletedLayer>
    </section>
  );
}
