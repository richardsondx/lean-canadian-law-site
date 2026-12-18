"use client";
import SourceIndex from "./SourceIndex";
import { parentOf, cityPath } from "@/lib/city";
import { useEffect, useState } from "react";
import { Intro, useCivic } from "./Civic";
import { LibraryNav, cityName } from "./Regions";
import { regional } from "@/lib/regional";
import { jurName } from "@/lib/i18n";
import { provinceCodes } from "@/lib/province-work";
import { cities } from "@/lib/building.mjs";
import board from "@/data/building.json";
const tree = "tor-trees-ch813",
  zoning = "ott-zoning-2008-250";
const examples: Record<string, string> = {
  [tree]:
    "https://www.toronto.ca/services-payments/building-construction/tree-ravine-protection-permits/when-to-apply-for-a-tree-or-ravine-permit/",
  [zoning]:
    "https://ottawa.ca/en/planning-development-and-construction/maps-and-zoning",
  "ontario-0":
    "https://www.ontario.ca/document/employment-standard-act-policy-and-interpretation-manual/part-vii-hours-work-and-eating-periods",
  "british-columbia-3":
    "https://www.bclaws.gov.bc.ca/civix/document/id/complete/statreg/00_96113_01#section32",
};
const norm = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
function Example({ id }: { id: string }) {
  const { tr } = useCivic();
  const date = id === zoning,
    diameter = id === tree;
  const [v, set] = useState(date ? "2026-03-11" : diameter ? "30" : "300");
  const result = date
    ? v < "2026-03-11"
      ? tr(
          "Start with 2008-250. Check the transition notice for this application.",
          "Consultez d’abord le règlement 2008-250 et les dispositions transitoires.",
        )
      : tr(
          "Check both 2008-250 and 2026-50. Review appeals and site-specific transition rules.",
          "Vérifiez les règlements 2008-250 et 2026-50, les appels et les dispositions transitoires locales.",
        )
    : diameter
      ? Number(v) >= 30
        ? tr(
            "Meets the 30 cm diameter threshold.",
            "Le seuil de 30 cm est atteint.",
          )
        : tr(
            "Below the 30 cm diameter threshold.",
            "Le diamètre est inférieur à 30 cm.",
          )
      : Number(v) > 300
        ? tr(
            "Past five consecutive hours.",
            "Plus de cinq heures consécutives.",
          )
        : tr(
            "Within five consecutive hours.",
            "Au plus cinq heures consécutives.",
          );
  return (
    <section className="lawExample">
      <h3>
        {date
          ? tr(
              "Which zoning texts should I check?",
              "Quels règlements consulter ?",
            )
          : diameter
            ? tr("Private tree diameter", "Diamètre d’un arbre privé")
            : tr("Meal break timing", "Pause-repas")}
      </h3>
      <p>
        {date
          ? tr(
              "Compare dates for a building permit application deemed complete by the city.",
              "Comparez les dates de dossiers de permis jugés complets par la Ville.",
            )
          : diameter
            ? tr(
                "Test the size threshold for a private tree measured at 1.4 m above ground. Other protections and exceptions may apply.",
                "Testez le diamètre à 1,4 m du sol. D’autres protections et exceptions peuvent s’appliquer.",
              )
            : tr(
                "Compare uninterrupted working time with the general five-hour limit. Assumes a covered employee with no split break or special exemption.",
                "Comparez la durée de travail continu à la limite générale de cinq heures, sans pause fractionnée ni exemption.",
              )}
      </p>
      <label>
        {date
          ? tr("Date deemed complete", "Date du dossier complet")
          : diameter
            ? tr("Diameter (cm)", "Diamètre (cm)")
            : tr("Minutes without a break", "Minutes sans pause")}
        <input
          type={date ? "date" : "number"}
          min={date ? "1900-01-01" : "0"}
          step={date ? "1" : "any"}
          value={v}
          onChange={(e) => set(e.target.value)}
        />
      </label>
      <output>
        {!v || (!date && Number(v) < 0)
          ? tr("Enter a valid value.", "Entrez une valeur valide.")
          : result}
      </output>
      <a href={examples[id]}>{tr("Read the source", "Lire la source")} ↗</a>
    </section>
  );
}
export default function RegionalLibrary() {
  const { tr, lang, live } = useCivic();
  const [q, query] = useState(""),
    [city, selectCity] = useState(""),
    [jur, filter] = useState(""),
    [id, pick] = useState(""),
    [interactive, only] = useState(false);
  const places = Object.keys(provinceCodes);
  const choices = Object.keys(cities).filter((c) => parentOf(c) === jur);
  const municipal = !!city && choices.includes(city);
  const name = (s: string) =>
    Object.hasOwn(cities, s)
      ? cityName(s)
      : jurName(
          s,
          live.jurisdictions.find((j) => j.slug === s)?.name || s,
          lang,
        );
  const laws = [
    ...(municipal
      ? []
      : regional.map(([slug, en, fr, url], i) => ({
          id: slug + "-" + i,
          slug,
          title: lang === "fr" && fr ? fr : en,
          detail: en,
          url,
          terms: en + " " + fr,
        }))),
    ...board.tasks
      .filter((t) =>
        municipal ? t.scope === "municipal" : t.scope === "ontario",
      )
      .map((t) => ({
        id: t.id,
        slug: municipal ? t.city : t.scope,
        title: t.sourceDoc,
        detail: lang === "fr" ? t.titleFr : t.title,
        url: t.issuerUrl,
        terms: t.title + " " + t.titleFr + (t.id === zoning ? " 2026-50" : ""),
      })),
  ].sort((a, b) => Number(!!examples[b.id]) - Number(!!examples[a.id]));
  useEffect(() => {
    function restore() {
      const params = new URLSearchParams(location.search);
      filter(params.get("jur") || "");
      selectCity(params.get("city") || "");
      pick(params.get("law") || params.get("task") || "");
      query(params.get("q") || "");
      only(params.get("try") === "1");
    }
    restore();
    window.addEventListener("popstate", restore);
    return () => window.removeEventListener("popstate", restore);
  }, []);
  function update(
    next: {
      city?: string;
      jur?: string;
      q?: string;
      law?: string;
      try?: string;
    },
    push = false,
  ) {
    const url = new URL(location.href);
    url.searchParams.delete("task");
    for (const [k, v] of Object.entries(next))
      if (v) url.searchParams.set(k, v);
      else url.searchParams.delete(k);
    if (push) history.pushState(null, "", url);
    else history.replaceState(null, "", url);
    if (next.city !== undefined) selectCity(next.city);
    if (next.jur !== undefined) filter(next.jur);
    if (next.q !== undefined) query(next.q);
    if (next.law !== undefined) pick(next.law);
    if (next.try !== undefined) only(next.try === "1");
  }
  const options = laws.filter(
    (l) =>
      (municipal ? l.slug === city : !jur || l.slug === jur) &&
      (!interactive || examples[l.id]) &&
      norm([l.title, l.terms, name(l.slug)].join(" ")).includes(norm(q.trim())),
  );
  const current = options.find((l) => l.id === id) || options[0];
  return (
    <div className="wrap reader">
      <LibraryNav scope="provincial" />
      <Intro
        tag={tr("Law Library", "Bibliothèque")}
        title={tr("Interactive Law Library", "Bibliothèque interactive")}
        description={tr(
          "Search selected laws, open the source and try individual rules. Examples are illustrations, not verified Lean results or legal advice.",
          "Recherchez des lois, consultez leur source et testez certaines règles. Illustrations sans vérification Lean ni avis juridique.",
        )}
      />
      <div className="regionNav places">
        <label>
          Province{" "}
          <select
            aria-label="Province"
            value={jur}
            onChange={(e) =>
              update(
                { jur: e.target.value, city: "", law: "", q: "", try: "" },
                true,
              )
            }
          >
            <option value="">
              {tr("All provinces", "Toutes les provinces")}
            </option>
            {places.map((s) => (
              <option key={s} value={s}>
                {name(s)}
              </option>
            ))}
          </select>
        </label>
        {choices.length > 0 && (
          <label>
            {tr("Municipality", "Municipalité")}{" "}
            <select
              aria-label={tr("Municipality", "Municipalité")}
              value={municipal ? city : ""}
              onChange={(e) =>
                update({ city: e.target.value, q: "", law: "", try: "" }, true)
              }
            >
              <option value="">
                {tr("Provincial laws", "Lois provinciales")}
              </option>
              {choices.map((c) => (
                <option key={c} value={c}>
                  {cityName(c)}
                </option>
              ))}
            </select>
          </label>
        )}
        {jur && (
          <a href={municipal ? cityPath(city) : "/jurisdictions/" + jur + "/"}>
            {municipal ? cityName(city) : name(jur)} ·{" "}
            {tr("Contribute", "Contribuer")} →
          </a>
        )}
      </div>
      <div className="toolbar lawFilters">
        <input
          type="search"
          aria-label={tr("Filter laws", "Filtrer les lois")}
          placeholder={tr("Filter laws…", "Filtrer les lois…")}
          value={q}
          onChange={(e) => update({ q: e.target.value, law: "" })}
        />
        <label>
          <input
            type="checkbox"
            checked={interactive}
            onChange={(e) =>
              update({ try: e.target.checked ? "1" : "", law: "" })
            }
          />
          {tr("Interactive only", "Exemples interactifs")}
        </label>
      </div>
      {current ? (
        <div className="split">
          <div className="listing">
            {options.map((l) => (
              <button
                key={l.id}
                aria-pressed={l.id === current.id}
                onClick={() => update({ law: l.id }, true)}
              >
                {l.title}
                <small>
                  {name(l.slug)} ·{" "}
                  {examples[l.id]
                    ? tr("Try it", "Essayer")
                    : tr("Source only", "Source seulement")}
                </small>
              </button>
            ))}
          </div>
          <article className="panel">
            <small>{name(current.slug)}</small>
            <h2>{current.title}</h2>
            {current.detail !== current.title && <p>{current.detail}</p>}
            <a href={current.url}>
              {current.slug === "montreal"
                ? tr("Borough example · Ville-Marie", "Exemple · Ville-Marie")
                : tr("Open source reference", "Consulter la référence")}{" "}
              ↗
            </a>
            {examples[current.id] ? (
              <Example key={current.id} id={current.id} />
            ) : (
              <p>
                {tr(
                  "Source reference only. Confirm the applicable edition and effective date with the issuer.",
                  "Référence seulement. Vérifiez l’édition et la date d’entrée en vigueur auprès de l’autorité.",
                )}
              </p>
            )}
          </article>
        </div>
      ) : (
        <div className="panel">
          <p>
            {tr(
              "No featured laws match these filters.",
              "Aucune loi en vedette ne correspond à ces filtres.",
            )}
          </p>
          <button
            className="btn secondary"
            onClick={() => update({ law: "", q: "", try: "" })}
          >
            {tr("Clear filters", "Effacer les filtres")}
          </button>
        </div>
      )}
      {jur && !municipal && !interactive && (
        <SourceIndex slug={jur} search={q} />
      )}{" "}
    </div>
  );
}
