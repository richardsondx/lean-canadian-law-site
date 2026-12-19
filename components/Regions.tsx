"use client";

import { cityPath } from "@/lib/city";
import { TextCredit } from "./TaskCredit";
import RegionWheel from "./RegionWheel";
import Link from "next/link";
import { useState } from "react";
import { useCivic } from "./Civic";
import { jurName } from "@/lib/i18n";
import { flagSrc } from "@/lib/data";
import metrics from "@/data/province-metrics.json";
import snapshot from "@/data/building-activity.json";
import { displayDate } from "@/lib/toronto.mjs";
import { cities } from "@/lib/building.mjs";

import { provinceCodes as codes } from "@/lib/province-work";
import { useEffect } from "react";
export function LibraryNav({ scope = "federal" }) {
  const { tr } = useCivic();
  return (
    <nav className="regionNav" aria-label={tr("Law Library", "Bibliothèque")}>
      {["federal", "provincial"].map((s, i) => (
        <Link
          key={s}
          aria-current={scope === s ? "page" : undefined}
          href={i ? "/library/" + s + "/" : "/library/"}
        >
          {[tr("Federal", "Fédéral"), tr("Provinces", "Provinces")][i]}
        </Link>
      ))}
    </nav>
  );
}
export function ProvinceCards({ anchor = true } = {}) {
  const { live, lang } = useCivic();
  return (
    <div className="provinceCards" id={anchor ? "provinces" : undefined}>
      {live.jurisdictions
        .filter((j) => codes[j.slug])
        .map((j) => (
          <Link key={j.slug} href={"/jurisdictions/" + j.slug + "/"}>
            <img src={flagSrc(j)} alt="" width="32" />
            {jurName(j.slug, j.name, lang)}
            <span>→</span>
          </Link>
        ))}
    </div>
  );
}
export function RegionActivity({ scope }: { scope: string }) {
  const { lang, tr } = useCivic();
  const rows = snapshot.rows.filter((r) =>
    scope === "provincial" ? codes[r.scope] : r.scope === scope,
  );
  const connected = rows.filter((r) => r.days);
  const days = snapshot.dates.map((_, i) =>
    connected.reduce((a, r) => a + r.days![i], 0),
  );
  const peak = Math.max(1, ...days);
  const date = (s: string) =>
    displayDate(s, lang + "-CA", { month: "short", day: "numeric" });
  return (
    <section className="activity-strip regional">
      <div>
        <p className="kicker">
          {scope === "municipal"
            ? tr("Municipal repositories", "Dépôts municipaux")
            : tr("Provincial repositories", "Dépôts provinciaux")}
        </p>
        <h2>
          {connected.length
            ? days.reduce((a, b) => a + b, 0) + " commits"
            : tr("Awaiting first repository", "En attente du premier dépôt")}
        </h2>
        <details>
          <summary>
            {connected.length} / {rows.length}{" "}
            {tr("repositories tracked", "dépôts suivis")} ·{" "}
            {date(snapshot.dates[0])} – {date(snapshot.dates[6])}
          </summary>
          {rows.map((r) => (
            <div key={r.repo}>
              {r.days ? (
                <a
                  href={
                    "https://github.com/richardsondx/" + r.repo + "/commits/"
                  }
                >
                  {r.repo} ↗ · {r.days.reduce((a, b) => a + b, 0)}
                </a>
              ) : (
                r.repo + " · " + tr("Unavailable", "Indisponible")
              )}
            </div>
          ))}
        </details>
      </div>
      <div>
        {days.map((n, i) => (
          <span className="dayBar" key={i}>
            {connected.length ? n : "—"}
            <i
              style={{
                height: (n * 66) / peak,
                background: n ? undefined : "transparent",
                borderBottom: n ? undefined : "1px solid var(--line)",
              }}
            />
            {date(snapshot.dates[i])}
          </span>
        ))}
      </div>
    </section>
  );
}

export function Provinces() {
  const { tr } = useCivic();
  return (
    <div className="wrap">
      <section className="regionIntro">
        <div>
          <p className="kicker">
            {tr("Contribute · Ten provinces", "Contribuer · Dix provinces")}
          </p>
          <h1>{tr("Provincial law", "Droit provincial")}</h1>
          <p>
            {tr(
              "Explore proposed and registered blocks across seven provincial repositories. English and French versions share one block. Select a province to browse its municipalities.",
              "Consultez les blocs de sept dépôts provinciaux. Les versions anglaise et française partagent un bloc. Choisissez une province pour voir ses municipalités.",
            )}
          </p>
          <Link
            className="btn"
            href="/contribute/?scope=provincial&layer=rules#layers"
          >
            {tr("See provincial tasks", "Voir les tâches provinciales")} →
          </Link>
        </div>
      </section>
      <a id="provinces" className="nbcBanner" href="/national-building-code/">
        <img src="/building-elevation.svg" alt="" width="152" />
        <div>
          <h2>{tr("National Building Code", "Code national du bâtiment")}</h2>
          <p>{tr("Review the shared model code to unlock provincial and municipal tasks.", "Vérifiez le code modèle commun pour débloquer les tâches provinciales et municipales.")}</p>
        </div>
        <strong>{tr("View tasks", "Voir les tâches")} →</strong>
      </a>
      <ProvinceCards anchor={false} />
      <RegionActivity scope="provincial" />
    </div>
  );
}
export function ProvinceWork({ slug }: { slug: string }) {
  const { tr, live, lang } = useCivic();
  const j = live.jurisdictions.find((j) => j.slug === slug)!;
  const sections = j.counts?.sections ?? metrics[slug as keyof typeof metrics]?.sections;
  return (
    <>
      <section className="regionHero" id="province-tasks">
        <div>
          <Link className="kicker" href="/provincial/">
            ← {tr("Provincial law", "Droit provincial")}
          </Link>
          <h1>
            <img src={flagSrc(j)} width="54" alt="" />{" "}
            {jurName(slug, j.name, lang)}
          </h1>
          {sections && (
            <p>
              {sections.toLocaleString(lang + "-CA")}{" "}
              {tr(
                "sections indexed across all languages. The disc shows the blocks selected for review.",
                "articles indexés, toutes langues confondues. Le disque présente les blocs sélectionnés pour vérification.",
              )}
            </p>
          )}
          <div><TextCredit slug={slug} link /></div>
          {sections && (
            <a className="btn" href="#layers">
              {tr("See tasks", "Voir les tâches")} ↓
            </a>
          )}
        </div>
        <RegionWheel scope="provincial" province={slug} />
      </section>
    </>
  );
}
export function CityLinks({ slug }: { slug: string }) {
  const { tr } = useCivic();
  const local = Object.keys(cities).filter(
    (k) => cities[k as keyof typeof cities] === slug,
  );
  if (!local.length) return null;
  return (
    <section className="block" id="cities">
      <h2>{tr("Municipalities", "Municipalités")}</h2>
      <div className="provinceCards">
        {local.map((city) => (
          <Link key={city} href={cityPath(city)}>
            <img src={"/flags/" + city + ".svg"} width="34" alt="" />
            <div>
              <strong>{cityName(city)}</strong>
              <br />
              <small>{tr("Municipal laws", "Règlements municipaux")}</small>
            </div>
            <span>→</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
export function cityName(k: string) {
  return k === "montreal" ? "Montréal" : k[0].toUpperCase() + k.slice(1);
}
