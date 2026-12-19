"use client";
import CompletedLayer from "@/components/CompletedLayer";

import { useEffect, useState } from "react";
import { blocks, tree, levels, status, taskLink } from "@/lib/regional-tasks";
import { useCivic } from "./Civic";
import { useEvidence } from "./Evidence";
import NextPriority from "./NextPriority";
import { dict } from "@/lib/i18n";
import { TextCredit, TaskCredit } from "./TaskCredit";
import { contributionPath, libraryPath, parentOf } from "@/lib/city";
import LayerTip from "./LayerTip";
import ProvinceSources from "./ProvinceSources";

export default function ProvinceLayers({
  slug,
  municipal = false,
}: {
  slug: string;
  municipal?: boolean;
}) {
  const { lang, tr } = useCivic();
  const { data, error } = useEvidence(slug === "toronto" ? tree : undefined);
  const [indexOpen, showIndex] = useState(false);
  const national = slug === "nbc";
  const tasks = blocks(
    lang === "fr",
    national ? "base" : municipal ? "municipal" : "provincial",
    slug,
  );
  useEffect(() => {
    function restore() {
      const url = new URL(location.href);
      const level = url.searchParams.get("layer");
      if (url.hash === "#index") showIndex(true);
      if (url.hash === "#layers" && level && levels.includes(level)) {
        document.getElementById("layer-" + level)?.scrollIntoView();
      }
    }
    restore();
    window.addEventListener("hashchange", restore);
    return () => window.removeEventListener("hashchange", restore);
  }, []);
  if (!tasks.length) return null;
  const headings = [
    [
      tr("Text", "Texte"),
      national ? tr("Model code sources", "Sources du code modèle") : municipal
        ? tr("By-law sources", "Sources municipales")
        : tr("Indexed sources", "Sources indexées"),
      national ? tr("Check the edition and the cited provisions before encoding the rules.", "Vérifiez l’édition et les dispositions citées avant d’encoder les règles.") : municipal
        ? tr(
            "Confirm the edition and local adoption of each by-law before encoding its rules.",
            "Vérifiez la version et l’adoption locale de chaque règlement avant de rédiger ses règles.",
          )
        : tr(
            "The source text is indexed. Each block needs a separate source review before Rules can begin.",
            "Le texte est indexé. Chaque bloc nécessite une vérification distincte de la source avant de passer aux règles.",
          ),
    ],
    [
      tr("Rules block coverage", "Couverture des blocs de règles"),
      tr("Rules by law", "Règles par loi"),
      tr(
        "Choose a block to see which provisions it covers and whether you can claim it.",
        "Choisissez un bloc pour consulter les dispositions visées et sa disponibilité.",
      ),
    ],
    [
      tr("Logic", "Logique"),
      tr("From written rules to Lean", "Des règles à la logique Lean"),
      tr(
        "Once a rule is accepted, express its conditions in Lean and prove that the two versions agree.",
        "Une fois la règle acceptée, traduisez ses conditions en Lean et démontrez leur équivalence.",
      ),
    ],
    [
      tr("Meaning", "Sens"),
      tr("Check the interpretation", "Vérifier l’interprétation"),
      tr(
        "Compare the logic with the source and test boundary cases. Check both official versions where available.",
        "Comparez la logique à la source et testez les cas limites. Vérifiez les deux versions officielles si elles existent.",
      ),
    ],
  ];
  return (
    <div id="layers" className="provinceLayers">
      {error && (
        <p role="status">
          {tr(
            "Review status unavailable. Claims and approvals may be incomplete.",
            "État des révisions indisponible. Les états peuvent être incomplets.",
          )}
        </p>
      )}
      <NextPriority tasks={tasks} data={data} from={national ? "nbc" : municipal ? slug : "province"} />
      {levels.map((level, i) => {
        const [label, title, note] = headings[i];
        const cards = tasks.map((t) => ({ t, state: status(t, i, data) }));
        const indexed = i === 0 && !national && !municipal;
        const reviewed = cards.filter(({t}) => data?.gates?.[t.id]?.accepted[0]).length;
        const complete = !indexed && cards.length > 0 && cards.every(c => c.state === "done");
        const Group = complete || indexed ? "details" : "div";
        const groupName = national ? tr("Division B", "Division B") : municipal
          ? tr("Municipal by-laws", "Règlements municipaux")
          : tr("Acts and regulations", "Lois et règlements");
        const states = ["done", "claimed", "unclaimed", "waiting"] as const;
        const labels = {
          done: tr("Done", "Terminé"),
          claimed: tr("Claimed", "Réservé"),
          unclaimed: tr("Open", "Libre"),
          waiting: tr("Locked", "Verrouillé"),
        };
        const totals = states
          .map((key) => ({
            key,
            count: cards.filter((c) => c.state === key).length,
          }))
          .filter((x) => x.count);
        return (
          <section
            key={level}
            id={"layer-" + level}
            className={i === 3 ? "meaningSection" : undefined}
          >
            <h2 className="layer-label layer-label-row">
              <span>
                {tr("Layer", "Niveau")} {i + 1} · {label}
              </span>
              <LayerTip layer={(i + 1) as 1 | 2 | 3 | 4} />
            </h2>
            <CompletedLayer title={title} done={indexed ? 0 : cards.filter(c => c.state === "done").length} total={cards.length} credit={!national && !municipal && i === 0 && <TextCredit slug={slug} />}>
            <div className={"card map-panel " + level + "-panel"}>
              <div className="rulesHeading">
                <h3>{title}</h3>
                {national ? null : i === 0 ? (
                  municipal ? (
                    <a className="btn" href={libraryPath(parentOf(slug), slug)}>
                      {tr("Law Library", "Bibliothèque")} →
                    </a>
                  ) : (
                    <button className="sourceButton" aria-haspopup="dialog" onClick={() => showIndex(true)}>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
                        <path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14" />
                      </svg>
                      Sources
                    </button>
                  )
                ) : (
                  <a
                    className="btn"
                    href={contributionPath(
                      municipal ? parentOf(slug) : slug,
                      municipal ? slug : "",
                      level,
                    )}
                  >
                    {tr("Contribute", "Contribuer")} →
                  </a>
                )}
              </div>
              <p className="rules-intro">{note}</p>
              <div className="segbar" aria-hidden="true">
                {totals.map(({ key, count }) => (
                  <span
                    key={key}
                    className={"seg seg-" + key}
                    style={{ width: (100 * count) / cards.length + "%" }}
                  />
                ))}
              </div>
              <div className="legend">
                {totals.map(({ key, count }) => (
                  <span key={key}>
                    <i className={"sw sw-" + key} />
                    {indexed ? cards.length + "/" + cards.length + tr(" indexed", " indexés") : count + " " + labels[key].toLocaleLowerCase()}
                  </span>
                ))}
              </div>
              {indexed && (data?.gates ? <>
                <div className="segbar reviewProgress" aria-hidden="true"><span style={{width: 100 * reviewed / cards.length + "%"}} /></div>
                <div className="legend"><span><i className="sw reviewKey" />{reviewed}/{cards.length} {tr("reviewed", "vérifiés")}</span></div>
              </> : <p>{tr("Review status unavailable", "État des révisions indisponible")}</p>)}
              <Group className="act-group" open={indexed || undefined}>
                {complete || indexed ? (
                  <summary className="act-bar">
                    <span className="act-bar-name">{groupName}</span>
                    {indexed && reviewed < cards.length ? <span>{data?.gates && (cards.length - reviewed) + tr(" to review", " à vérifier")}</span> : <span className="status done">{tr("Complete", "Terminé")}</span>}
                    <span className="act-progress">{cards.length}/{cards.length} {tr("blocks", "blocs")}</span>
                    {!national && !municipal && i === 0 && <TextCredit slug={slug} />}
                    <span className="act-bar-action">
                      <span className="showText">{dict[lang].design.showBlocks}</span>
                      <span className="hideText">{dict[lang].design.hideBlocks}</span>
                      <span aria-hidden="true" className="done-chevron">▾</span>
                    </span>
                  </summary>
                ) : (
                  <div className="act-head">
                    <h4>{groupName}</h4>
                    <p className="act-progress">{cards.length} {tr("blocks", "blocs")}</p>
                  </div>
                )}
                <div className={indexed ? "bt-grid reviewGrid" : "bt-grid"}>
                  {cards.map(({ t, state }) => {
                    const accepted =
                      t.id === data?.id
                        ? data?.merged.find((m) => m.layer === level)
                        : data?.gates?.[t.id]?.accepted[i];
                    const gate = data?.gates?.[t.id];
                    const receipt = gate?.accepted[0];
                    const write = indexed && gate?.next === "rules" && !gate.work;
                    const review = (indexed || i === 1 && !!t.source) && gate?.next === "text" && !gate.work;
                    const reviewers = receipt?.reviewers ?? (receipt?.reviewer ? [receipt.reviewer] : []);
                    const holder =
                      accepted?.name ||
                      (state === "claimed" ? data?.gates?.[t.id]?.work?.name ?? data?.work?.name : undefined);
                    const next =
                      !i && t.source
                        ? tr("Indexed", "Indexé") + " · " + t.source.languages.join(" · ").toUpperCase()
                        : state === "waiting"
                        ? municipal && data?.gates?.[t.id]?.blockers.length
                          ? tr(
                              "Building prerequisites",
                              "Prérequis du bâtiment",
                            )
                          : [
                              tr("Source review required", "Source à vérifier"),
                              tr(
                                "Scope review required",
                                "Périmètre à vérifier",
                              ),
                              tr(
                                "Requires accepted rules",
                                "Règles acceptées requises",
                              ),
                              tr(
                                "Requires verified logic",
                                "Logique vérifiée requise",
                              ),
                            ][i]
                        : state === "unclaimed"
                          ? tr("Ready to claim", "Prêt à réserver")
                          : holder
                            ? ""
                            : t.source?.languages
                                .map((l) => l.toUpperCase())
                                .join(" · ");
                    return (
                      <a
                        className={indexed && !receipt ? "btile" : "btile btile-" + state}
                        href={taskLink(t, write ? 1 : review ? 0 : i, national ? "nbc" : municipal ? "city" : "province")}
                        key={t.id}
                      >
                        <span className="btile-name">{national && tr("Part ", "Partie ") + t.code + " · "}{t.title}</span>
                        <span className="btile-meta">
                          <span
                            className={
                              "status " +
                              (indexed && !receipt ? "pending" : state === "unclaimed" ? "open" : state)
                            }
                          >
                            {indexed ? receipt ? tr("✓ Reviewed", "✓ Vérifié") : review ? tr("Needs review", "À vérifier") : tr("Indexed", "Indexé") : labels[state]}
                          </span>
                          {accepted?.rules ? (
                            <span className="btile-count">
                              {accepted.rules} {tr("rule", "règle")}
                            </span>
                          ) : null}
                        </span>
                        <span className="btile-ready">{next}</span>
                        {indexed ? <>
                          <span className="by">{tr("Indexed by", "Indexé par")} <TextCredit slug={slug} /></span>
                          <span className="by">{tr("Reviewed by", "Vérifié par")} {reviewers.length
                            ? reviewers.map(r => "@" + r.login).join(", ")
                            : receipt ? tr("Not recorded", "Non consigné") : gate ? tr("Pending", "En attente") : "—"}</span>
                        </> : <TaskCredit task={t} index={i} data={data} />}
                        <span className="cardTarget">
                          {write ? tr("Write a rule", "Rédiger une règle") : review ? tr("Review source", "Vérifier la source") : tr("View task", "Voir la tâche")} →
                        </span>
                      </a>
                    );
                  })}
                </div>
              </Group>
              {indexed && indexOpen && <ProvinceSources slug={slug} tasks={tasks} data={data} close={() => showIndex(false)} />}
            </div>
            </CompletedLayer>
          </section>
        );
      })}
    </div>
  );
}
