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
import SourceIndex from "./SourceIndex";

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
        const complete = cards.length > 0 && cards.every(c => c.state === "done");
        const Group = complete ? "details" : "div";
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
            <CompletedLayer title={title} done={cards.filter(c => c.state === "done").length} total={cards.length} credit={!national && !municipal && i === 0 && <TextCredit slug={slug} facesOnly />}>
            <div className={"card map-panel " + level + "-panel"}>
              <div className="rulesHeading">
                <h3>{title}</h3>
                {national ? null : i === 0 ? (
                  municipal ? (
                    <a className="btn" href={libraryPath(parentOf(slug), slug)}>
                      {tr("Law Library", "Bibliothèque")} →
                    </a>
                  ) : (
                    <a
                      className="btn"
                      href="#index"
                      onClick={() => showIndex(true)}
                    >
                      {tr("Search index", "Rechercher")} →
                    </a>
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
                    {count} {labels[key].toLocaleLowerCase()}
                  </span>
                ))}
              </div>
              <Group className="act-group">
                {complete ? (
                  <summary className="act-bar">
                    <span className="act-bar-name">{groupName}</span>
                    <span className="status done">{tr("Complete", "Terminé")}</span>
                    <span className="act-progress">{cards.length}/{cards.length} {tr("blocks", "blocs")}</span>
                    {!national && !municipal && i === 0 && <TextCredit slug={slug} facesOnly />}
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
                <div className="bt-grid">
                  {cards.map(({ t, state }) => {
                    const accepted =
                      t.id === data?.id
                        ? data?.merged.find((m) => m.layer === level)
                        : data?.gates?.[t.id]?.accepted[i];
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
                        className={"btile btile-" + state}
                        href={taskLink(t, i, national ? "nbc" : municipal ? "city" : "province")}
                        key={t.id}
                      >
                        <span className="btile-name">{national && tr("Part ", "Partie ") + t.code + " · "}{t.title}</span>
                        <span className="btile-meta">
                          <span
                            className={
                              "status " +
                              (state === "unclaimed" ? "open" : state)
                            }
                          >
                            {state === "done" && <span aria-hidden="true">✓ </span>}{labels[state]}
                          </span>
                          {accepted?.rules ? (
                            <span className="btile-count">
                              {accepted.rules} {tr("rule", "règle")}
                            </span>
                          ) : null}
                        </span>
                        <span className="btile-ready">{next}</span>
                        <TaskCredit task={t} index={i} data={data} />
                        <span className="cardTarget">
                          {tr("View task", "Voir la tâche")} →
                        </span>
                      </a>
                    );
                  })}
                </div>
              </Group>
              {i === 0 && !municipal && !national && (
                <details
                  id="index"
                  open={indexOpen}
                  onToggle={(e) => showIndex(e.currentTarget.open)}
                >
                  <summary>
                    {tr(
                      "Full provincial source index",
                      "Index provincial complet",
                    )}
                  </summary>
                  {indexOpen && <SourceIndex slug={slug} embedded />}
                </details>
              )}
            </div>
            </CompletedLayer>
          </section>
        );
      })}
    </div>
  );
}
