"use client";
import { cityName } from "./Regions";
import RegionWheel from "./RegionWheel";
import { LayerPicker } from "./views/ContributeView";
import { useCivic } from "./Civic";
import { allTasks, taskLink } from "@/lib/regional-tasks";
import { parentOf, libraryPath } from "@/lib/city";
import { jurName } from "@/lib/i18n";
export default function Building({ city }: { city: string }) {
  const { tr, lang, live } = useCivic(),
    slug = parentOf(city);
  const laws = allTasks(lang === "fr").filter(
    (t) => t.scope === "municipal" && t.slug === city,
  );
  return (
    <div className="wrap">
      <section className="regionHero">
        <div>
          <a className="kicker" href={"/jurisdictions/" + slug + "/#cities"}>
            ←{" "}
            {jurName(
              slug,
              live.jurisdictions.find((j) => j.slug === slug)?.name || slug,
              lang,
            )}
          </a>
          <h1>{cityName(city)}</h1>
          <p>
            {tr("Municipal laws", "Règlements municipaux")} ·{" "}
            {tr(
              "Select a by-law to read its source or a block to review the work.",
              "Choisissez un règlement pour lire la source ou un bloc pour examiner le travail.",
            )}
          </p>
          <a className="btn" href={libraryPath(slug, city)}>
            {tr("Open Law Library", "Voir la bibliothèque")} →
          </a>
        </div>
        <RegionWheel scope="municipal" province={city} />
      </section>
      <section className="block">
        <h2>{tr("Municipal laws", "Règlements municipaux")}</h2>
        {laws.map((t) => (
          <a
            className="blockRow"
            key={t.id}
            href={libraryPath(slug, city) + "&law=" + t.id}
          >
            {t.plan?.sourceDoc} →
          </a>
        ))}
      </section>
      <LayerPicker municipal province={city} />
      <section className="block" id="dependencies">
        <p className="kicker">Build Canada</p>
        <h2>
          {tr("Building code prerequisites", "Prérequis du code du bâtiment")}
        </h2>
        <p>
          {tr(
            "Review the national model and local adoption before zoning. These shared tasks are excluded from city totals.",
            "Vérifiez le modèle national et l’adoption locale avant le zonage. Ces tâches partagées sont exclues des totaux municipaux.",
          )}
        </p>
        {allTasks(lang === "fr")
          .filter(
            (t) =>
              t.scope === "base" ||
              (t.plan && t.scope === "provincial" && t.slug === slug),
          )
          .map((t) => (
            <a className="blockRow" key={t.id} href={taskLink(t, 1, city)}>
              {t.title} →
            </a>
          ))}
      </section>
    </div>
  );
}
