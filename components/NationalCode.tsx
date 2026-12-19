"use client";
import Link from "next/link";
import { allTasks, blocks, levels, taskLink } from "@/lib/regional-tasks";
import { useCivic } from "./Civic";
import { useEvidence } from "./Evidence";
import ProvinceLayers from "./ProvinceLayers";
import ProvinceProgress from "./ProvinceProgress";
import RegionWheel from "./RegionWheel";

export default function NationalCode() {
  const { lang, tr } = useCivic();
  const { data } = useEvidence();
  const fr = lang === "fr";
  const national = new Set(blocks(fr, "base").map(t => t.id));
  const waiting = allTasks(fr).flatMap(task => {
    const gate = data?.gates?.[task.id];
    if (!gate || gate.work || gate.accepted.length >= levels.length ||
        !gate.blockers.some(id => national.has(id))) return [];
    return [{task, gate}];
  });
  const direct = waiting.filter(({gate}) => gate.blockers.every(id => national.has(id)));
  return (
    <div className="wrap nationalCode">
      <section className="regionHero">
        <div>
          <Link className="kicker" href="/provincial/#provinces">← {tr("Provinces", "Provinces")}</Link>
          <h1>{tr("National Building Code", "Code national du bâtiment")}</h1>
          <p>{tr(
            "Review fire protection in Part 3 and spatial separation in Part 9. Provinces and cities can reuse this work when checking their own building requirements.",
            "Vérifiez la protection incendie de la partie 3 et les distances limitatives de la partie 9. Les provinces et les villes pourront réutiliser ce travail pour vérifier leurs propres exigences.",
          )}</p>
          <a className="btn" href="#layers">{tr("See tasks", "Voir les tâches")} ↓</a>
        </div>
        <RegionWheel scope="base" province="nbc" />
      </section>
      <ProvinceProgress slug="nbc" />
      {direct.length > 0 && (
        <section id="downstream" className="block nbcNext">
          <p className="kicker">{tr("Prerequisite", "Prérequis")}</p>
          <h2>{tr("What opens next?", "Quelles tâches se débloquent ensuite ?")}</h2>
          <p>{tr("Once both blocks pass all four layers, these tasks can begin.", "Une fois les quatre niveaux des deux blocs validés, ces tâches pourront commencer.")}</p>
          <div className="provinceCards">
            {direct.map(({task: t, gate}) => (
              <a key={t.id} href={taskLink(t, gate.accepted.length, "nbc")}>
                <div><small>{t.slug[0].toUpperCase() + t.slug.slice(1)}</small><br/>{t.title}</div><span>→</span>
              </a>
            ))}
          </div>
          {waiting.length > direct.length && <p>{waiting.length - direct.length} {tr("other tasks also need provincial or municipal reviews.", "autres tâches nécessitent aussi des révisions provinciales ou municipales.")}</p>}
        </section>
      )}
      <ProvinceLayers slug="nbc" />
    </div>
  );
}
