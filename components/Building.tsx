"use client";
import { cityName } from "./Regions";
import RegionWheel from "./RegionWheel";
import ProvinceLayers from "./ProvinceLayers";
import { useCivic } from "./Civic";
import { BuildingPath } from "./BuildingPath";
import ProvinceProgress from "./ProvinceProgress";
import { parentOf } from "@/lib/city";
import { jurName } from "@/lib/i18n";
export default function Building({ city }: { city: string }) {
  const { tr, lang, live } = useCivic(),
    slug = parentOf(city);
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
          <h1>
            <img src={"/flags/" + city + ".svg"} alt="" width="54" />{" "}
            {cityName(city)}
          </h1>
          <p>
            {tr("Municipal laws", "Règlements municipaux")} ·{" "}
            {tr(
              "Choose a task below to review its by-law, source and prerequisites.",
              "Choisissez un règlement pour lire la source ou un bloc pour examiner le travail.",
            )}
          </p>
          <a className="btn" href="#dependencies">
            {tr("See what’s open", "Voir les tâches ouvertes")} →
          </a>
        </div>
        <RegionWheel scope="municipal" province={city} />
      </section>
      <ProvinceProgress slug={city} />
      <BuildingPath city={city} />
      <ProvinceLayers slug={city} municipal />
    </div>
  );
}
