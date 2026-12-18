"use client";
import { RegionActivity } from "./Regions";
import RegionWheel from "./RegionWheel";
import { LayerPicker } from "./views/ContributeView";
import { useCivic } from "./Civic";
import { allTasks, taskLink } from "@/lib/regional-tasks";
import { useEffect } from "react";
export default function Building() {
  const { tr, lang } = useCivic();
  useEffect(() => {
    const old = allTasks(false).find(
      (t) => t.id === new URLSearchParams(location.search).get("task"),
    );
    if (old) location.replace(taskLink(old));
  }, []);
  return (
    <div className="wrap">
      <section className="regionHero">
        <div>
          <p className="kicker">
            {tr(
              "Build Canada · Community challenge",
              "Build Canada · Défi collectif",
            )}
          </p>
          <h1>
            {tr("Municipal building codes", "Codes du bâtiment municipaux")}
          </h1>
          <p>
            {tr(
              "Six cities, one block at a time. City by-laws are grouped by city. The national model and provincial codes are shared prerequisites.",
              "Six villes, un bloc à la fois. Les règlements sont regroupés par ville. Le modèle national et les codes provinciaux sont des prérequis communs.",
            )}
          </p>
          <a href="#layers" className="btn">
            {tr("See municipal tasks", "Voir les tâches municipales")} ↓
          </a>
        </div>
        <RegionWheel scope="municipal" />
      </section>
      <section id="tasks">
        <LayerPicker municipal />
      </section>
      <section className="block">
        <p className="kicker">
          {tr("Shared prerequisites", "Prérequis communs")}
        </p>
        <h2>{tr("Building codes", "Codes du bâtiment")}</h2>
        <p>
          {tr(
            "Review the national model first, then provincial changes and permits. Zoning and other by-laws follow city by city. Draft claims and inherited rules earn no credit.",
            "Vérifiez le modèle national, puis les modifications provinciales et les permis. Le zonage et les autres règlements suivent par ville. Les tâches provisoires ou héritées ne donnent aucun point.",
          )}
        </p>
        {allTasks(lang === "fr")
          .filter((t) => t.plan && t.scope !== "municipal")
          .map((t) => (
            <a
              className="blockRow"
              key={t.id}
              href={taskLink(t, 1, "municipal")}
            >
              {t.plan?.sourceDoc} · {t.title} →
            </a>
          ))}
      </section>
      <RegionActivity scope="municipal" />
    </div>
  );
}
