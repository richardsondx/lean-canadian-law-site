"use client";

import { useEffect, useState } from "react";
import { blocks, esa, levels, status, taskLink } from "@/lib/regional-tasks";
import { useCivic } from "./Civic";
import { useEvidence } from "./Evidence";
import LayerTip from "./LayerTip";
import SourceIndex from "./SourceIndex";

export default function ProvinceLayers({ slug }: { slug: string }) {
  const { lang, tr } = useCivic();
  const { data, error } = useEvidence();
  const [indexOpen, showIndex] = useState(false);
  const tasks = blocks(lang === "fr", "provincial", slug);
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
      tr("Indexed sources", "Sources indexées"),
      tr(
        "Each card opens the source details for one block. Search the full index for other Acts and regulations.",
        "Ouvrez une fiche pour consulter ses sources. Recherchez les autres lois et règlements dans l’index complet.",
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
      {error && slug === "ontario" && (
        <p role="status">
          {tr(
            "Local review unavailable. Claim and merge status may be incomplete.",
            "Révision locale indisponible. Les états peuvent être incomplets.",
          )}
        </p>
      )}
      {levels.map((level, i) => {
        const [label, title, note] = headings[i];
        const cards = tasks.map((t) => ({ t, state: status(t, i, data) }));
        const states = ["done", "claimed", "unclaimed", "waiting"] as const;
        const labels = {
          done: i === 0 ? tr("Indexed", "Indexé") : tr("Done", "Terminé"),
          claimed: tr("Claimed", "Réservé"),
          unclaimed: tr("Open", "Libre"),
          waiting: tr("Pending", "En attente"),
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
            <div className={"card map-panel " + level + "-panel"}>
              <div className="rulesHeading">
                <h3>{title}</h3>
                {i === 0 ? (
                  <a
                    className="btn"
                    href="#index"
                    onClick={() => showIndex(true)}
                  >
                    {tr("Search index", "Rechercher")} →
                  </a>
                ) : (
                  <a
                    className="btn"
                    href={
                      "/contribute/?scope=provincial&layer=" +
                      level +
                      "&filter=" +
                      slug +
                      "#layers"
                    }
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
              <div className="act-group">
                <div className="act-head">
                  <h4>{tr("Acts and regulations", "Lois et règlements")}</h4>
                  <p className="act-progress">
                    {cards.length} {tr("blocks", "blocs")}
                  </p>
                </div>
                <div className="bt-grid">
                  {cards.map(({ t, state }) => {
                    const accepted =
                      t.id === esa
                        ? data?.merged.find((m) => m.layer === level)
                        : undefined;
                    const holder =
                      accepted?.name ||
                      (state === "claimed" ? data?.work?.name : undefined);
                    const next =
                      state === "waiting"
                        ? [
                            "",
                            tr("Scope review required", "Périmètre à vérifier"),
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
                            ? "@" + holder
                            : t.source?.languages
                                .map((l) => l.toUpperCase())
                                .join(" · ");
                    return (
                      <a
                        className={"btile btile-" + state}
                        href={taskLink(t, i, "province")}
                        key={t.id}
                      >
                        <span className="btile-name">{t.title}</span>
                        <span className="btile-meta">
                          <span
                            className={
                              "status " +
                              (state === "unclaimed" ? "open" : state)
                            }
                          >
                            {labels[state]}
                          </span>
                          {accepted?.rules ? (
                            <span className="btile-count">
                              {accepted.rules} {tr("rule", "règle")}
                            </span>
                          ) : null}
                        </span>
                        <span className="btile-ready">{next}</span>
                        <span className="cardTarget">
                          {tr("View task", "Voir la tâche")} →
                        </span>
                      </a>
                    );
                  })}
                </div>
              </div>
              {i === 0 && (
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
          </section>
        );
      })}
    </div>
  );
}
