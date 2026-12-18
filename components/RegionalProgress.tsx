"use client";
import Link from "next/link";
import { useState } from "react";
import { useCivic } from "./Civic";
import { jurName } from "@/lib/i18n";
import { assignments } from "@/lib/province-work";
import board from "@/data/building.json";
import { layerNames, usePractice } from "./Workshop";

export default function RegionalProgress({
  scope,
  level,
  province,
}: {
  scope: string;
  level: number;
  province?: string;
}) {
  const { tr, lang, live } = useCivic();
  const { state } = usePractice();
  const [local, toggle] = useState(false);
  const [filter, set] = useState("");
  const names = layerNames(tr),
    name = names[level];
  const municipal = scope === "municipal";
  const rows = municipal
    ? board.tasks.map((t) => ({
        id: t.id,
        title: lang === "fr" ? t.titleFr : t.title,
        slug: t.scope === "ontario" ? "ontario" : t.city,
        recorded: false,
        building: true,
      }))
    : assignments(lang === "fr").filter(
        (t) => !province || t.slug === province,
      );
  const group = (s: string) =>
    municipal
      ? s === "nbc"
        ? tr("National model", "Modèle national")
        : s === "montreal"
          ? "Montréal"
          : s[0].toUpperCase() + s.slice(1)
      : jurName(
          s,
          live.jurisdictions.find((j) => j.slug === s)?.name || s,
          lang,
        );
  const groups = [...new Set(rows.map((t) => t.slug))];
  const filtered = rows.filter((t) => !filter || filter === t.slug);
  type Row = (typeof rows)[number];
  function status(t: Row) {
    if (!local) return t.recorded && level === 0 ? "done" : "waiting";
    const done = state?.merged[t.id]?.length || 0;
    return done > level
      ? "done"
      : done < level
        ? "waiting"
        : state?.work[t.id]
          ? "claimed"
          : "unclaimed";
  }
  const href = (t: Row) =>
    local
      ? "/workshop/?task=" + t.id
      : t.building
        ? "/municipal/?task=" + t.id + "#" + t.id
        : "/jurisdictions/" + t.slug + "/?task=" + t.id + "#province-tasks";
  const count = (items: Row[], s: string) =>
    items.filter((t) => status(t) === s).length;
  const labels: Record<string, string> = {
    done: tr("Recorded", "Enregistré"),
    waiting: local
      ? tr("Prerequisite pending", "Prérequis en attente")
      : tr("No evidence yet", "Sans preuve"),
    claimed: tr("Claimed", "Réservé"),
    unclaimed: tr("Open", "Libre"),
  };
  const description = (t: Row) =>
    t.title +
    " · " +
    labels[status(t)] +
    (local && status(t) === "claimed" ? " @" + state?.work[t.id]?.name : "");
  return (
    <section className="progress-section">
      <div className="regionalControls">
        {!province && (
          <select
            aria-label={municipal ? tr("City", "Ville") : "Province"}
            value={filter}
            onChange={(e) => set(e.target.value)}
          >
            <option value="">
              {municipal
                ? tr("All cities and base", "Villes et modèle national")
                : tr("All provinces", "Toutes les provinces")}
            </option>
            {groups.map((s) => (
              <option key={s} value={s}>
                {group(s)}
              </option>
            ))}
          </select>
        )}
        <nav className="diskMode">
          <button aria-pressed={!local} onClick={() => toggle(false)}>
            {tr("Recorded coverage", "Couverture enregistrée")}
          </button>
          <button aria-pressed={local} onClick={() => toggle(true)}>
            {tr("Local practice", "Exercice local")}
          </button>
        </nav>
      </div>
      <p>
        {local
          ? tr(
              "Practice merges only. Each task starts with Text. Merge it to open Rules, then Logic and Meaning.",
              "Exercices locaux uniquement. Intégrez le texte pour débloquer les règles, puis la logique et le sens.",
            )
          : municipal
            ? tr(
                "Draft claims and completions do not establish verified coverage. Ontario prerequisites are shared with Provincial and credited once.",
                "Les états provisoires ne prouvent pas la couverture. Les tâches ontariennes figurent aussi sous Provincial et ne comptent qu’une fois.",
              )
            : tr(
                "Text counts indexed source groups. Later layers require separate evidence. Select a tile to inspect the work.",
                "Texte compte les groupes indexés. Les autres niveaux exigent des preuves distinctes. Sélectionnez une case.",
              )}
      </p>
      <div className="split">
        <div className="panel">
          <div className="spread">
            {name}
            <b>
              {count(filtered, "done")}/{filtered.length}{" "}
              {tr("tasks", "tâches")}
            </b>
          </div>
          <div className="matrix">
            {filtered.map((t) => (
              <Link
                key={t.id}
                href={href(t)}
                className={status(t)}
                title={group(t.slug) + " · " + description(t)}
                aria-label={group(t.slug) + " · " + description(t)}
              />
            ))}
          </div>
          <p>
            {count(filtered, "done")} {labels.done} ·{" "}
            {count(filtered, "waiting")} {labels.waiting}
            {local && (
              <>
                {" "}
                · {count(filtered, "unclaimed")} {labels.unclaimed} ·{" "}
                {count(filtered, "claimed")} {labels.claimed}
              </>
            )}
          </p>
          <p>
            {
              [
                tr(
                  "Index the source and pin its version.",
                  "Indexer la source et fixer sa version.",
                ),
                tr(
                  "Identify the conditions, exceptions and outcome.",
                  "Relever les conditions, les exceptions et le résultat.",
                ),
                tr(
                  "Turn the conditions into typed Lean predicates.",
                  "Traduire les conditions en prédicats Lean typés.",
                ),
                tr(
                  "Check source meaning and boundary cases. Compare official language versions where available.",
                  "Vérifier le sens et les limites. Comparer les versions linguistiques officielles disponibles.",
                ),
              ][level]
            }
          </p>
          <Link
            className="btn"
            href={
              "/workshop/?task=" +
              (filtered.find((t) => status(t) === "unclaimed") || filtered[0])
                .id
            }
          >
            {tr("Open local workshop", "Ouvrir l’atelier local")} →
          </Link>
        </div>
        <div className="panel ledger">
          <h3>
            {name}
            {province
              ? tr(" by source", " par source")
              : municipal
                ? tr(" by city", " par ville")
                : tr(" by province", " par province")}
          </h3>
          {groups
            .filter((s) => !filter || filter === s)
            .map((s) => {
              const groupRows = filtered.filter((t) => t.slug === s);
              return (
                <details key={s} open={!!province || !!filter}>
                  <summary>
                    {group(s)}{" "}
                    <b>
                      {count(groupRows, "done")}/{groupRows.length}
                      {local &&
                        " · " +
                          count(groupRows, "unclaimed") +
                          " " +
                          labels.unclaimed}
                    </b>
                  </summary>
                  {groupRows.map((t) => (
                    <Link href={href(t)} key={t.id}>
                      {description(t)} →
                    </Link>
                  ))}
                </details>
              );
            })}
        </div>
      </div>
    </section>
  );
}
