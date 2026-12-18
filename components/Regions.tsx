"use client";

import RegionWheel from "./RegionWheel";
import Link from "next/link";
import { useState } from "react";
import { useCivic } from "./Civic";
import { jurName } from "@/lib/i18n";
import { flagSrc } from "@/lib/data";
import snapshot from "@/data/building-activity.json";
import { displayDate } from "@/lib/toronto.mjs";
import { cities } from "@/lib/building.mjs";

import { provinceCodes as codes } from "@/lib/province-work";
import { useEffect } from "react";
export function LibraryNav({ scope = "federal" }) {
  const { tr } = useCivic();
  return (
    <nav className="regionNav" aria-label={tr("Law Library", "Bibliothèque")}>
      {["federal", "provincial", "municipal"].map((s, i) => (
        <Link
          key={s}
          aria-current={scope === s ? "page" : undefined}
          href={i ? "/library/" + s + "/" : "/library/"}
        >
          {
            [
              tr("Federal", "Fédéral"),
              tr("Provincial", "Provincial"),
              tr("Municipal", "Municipal"),
            ][i]
          }
        </Link>
      ))}
    </nav>
  );
}
export function ProvinceCards() {
  const { live, lang } = useCivic();
  return (
    <div className="provinceCards">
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
      <section className="regionHero">
        <div>
          <p className="kicker">
            {tr("Contribute · Ten provinces", "Contribuer · Dix provinces")}
          </p>
          <h1>{tr("Provincial law", "Droit provincial")}</h1>
          <p>
            {tr(
              "Explore registered blocks across seven provincial repositories. English and French versions share one block. Ontario’s two building code proposals are awaiting evidence.",
              "Consultez les blocs de sept dépôts provinciaux. Les versions anglaise et française partagent un bloc. Deux projets du code ontarien attendent des preuves.",
            )}
          </p>
          <Link
            className="btn"
            href="/contribute/?scope=provincial&layer=rules#layers"
          >
            {tr("See provincial tasks", "Voir les tâches provinciales")} →
          </Link>
        </div>
        <RegionWheel scope="provincial" />
      </section>
      <ProvinceCards />
      <RegionActivity scope="provincial" />
    </div>
  );
}
export function ProvinceWork({ slug }: { slug: string }) {
  const { tr, live, lang } = useCivic();
  const j = live.jurisdictions.find((j) => j.slug === slug)!;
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
          {j.counts?.sections && (
            <p>
              {j.counts.sections.toLocaleString(lang + "-CA")}{" "}
              {tr(
                "sections indexed across the repository. The disk covers only registered blocks.",
                "articles indexés dans le dépôt. Le disque montre uniquement les blocs enregistrés.",
              )}
            </p>
          )}
          {slug === "ontario" && (
            <p>
              {tr(
                "Start with split eating periods under the Employment Standards Act. Local merges update this disk and the provincial total.",
                "Commencez par les pauses-repas. Les intégrations locales mettent à jour les deux disques.",
              )}
            </p>
          )}
          {j.counts?.sections && (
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
    <section className="block">
      <p className="kicker">{tr("Building codes", "Codes du bâtiment")}</p>
      <h2>{tr("City projects", "Projets municipaux")}</h2>
      <p>
        {tr(
          "Provincial statutes and building code reviews are tracked separately.",
          "Les lois provinciales et les vérifications du code du bâtiment sont suivies séparément.",
        )}
      </p>
      <div className="regionNav">
        {local.map((k) => (
          <Link key={k} href={"/municipal/?city=" + k + "#tasks"}>
            {cityName(k)} →
          </Link>
        ))}
      </div>
    </section>
  );
}
export function cityName(k: string) {
  return k === "montreal" ? "Montréal" : k[0].toUpperCase() + k.slice(1);
}
