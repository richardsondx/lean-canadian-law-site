"use client";
import { PlaceFilters } from "./PlaceFilters";
import { parentOf } from "@/lib/city";
import { provinceCodes } from "@/lib/province-work";
import { cities } from "@/lib/building.mjs";
import { TaskCredit } from "./TaskCredit";
import SourceIndex from "./SourceIndex";
import Link from "next/link";
import { useState, useEffect } from "react";
import { useCivic } from "./Civic";
import { jurName } from "@/lib/i18n";
import { blocks, tree, status as stage, taskLink } from "@/lib/regional-tasks";
import { useEvidence } from "./Evidence";

import { layerNames } from "./Workshop";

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

  const [filter, set] = useState(""),
    [city, choose] = useState("");
  const name = layerNames(tr)[level];
  const municipal = !!city;
  const { data, error } = useEvidence(city === "toronto" ? tree : undefined);
  const rows = blocks(
    lang === "fr",
    municipal ? "municipal" : "provincial",
    city || filter || undefined,
  );
  useEffect(() => {
    function sync() {
      const params = new URLSearchParams(location.search),
        p = params.get("filter") || "",
        c = params.get("city") || "";
      set(Object.hasOwn(provinceCodes, p) ? p : "");
      choose(Object.hasOwn(cities, c) && parentOf(c) === p ? c : "");
    }
    sync();
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, []);
  function change(p: string, c: string) {
    const url = new URL(location.href);
    for (const [k, v] of [
      ["filter", p],
      ["city", c],
    ])
      if (v) url.searchParams.set(k, v);
      else url.searchParams.delete(k);
    history.pushState(null, "", url);
    set(p);
    choose(c);
  }
  const controls = (
    <div className="regionNav places">
      <PlaceFilters province={filter} city={city} change={change} />
    </div>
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
  const groupId = (t: (typeof rows)[number]) =>
    province ? (t.plan ? t.plan.sourceDoc : t.title) : t.slug;
  const groups = [...new Set(rows.map(groupId))];
  const filtered = rows;
  type Row = (typeof rows)[number];
  const status = (t: Row) => stage(t, level, data);
  const href = (t: Row) =>
    taskLink(t, level, "contribute") +
    (filter ? "&filter=" + filter : "") +
    (city ? "&city=" + city : "");
  if (!rows.length)
    return (
      <section className="progress-section">
        {controls}
        <p>
          {tr(
            "No provincial blocks registered yet.",
            "Aucun bloc provincial enregistré.",
          )}
        </p>
      </section>
    );
  const count = (items: Row[], s: string) =>
    items.filter((t) => status(t) === s).length;
  const labels: Record<string, string> = {
    done: tr("Done", "Terminé"),
    waiting: tr("Locked", "Verrouillé"),
    claimed: tr("Claimed", "Réservé"),
    unclaimed: tr("Open", "Libre"),
  };
  const reviewOpen = (t: Row) => !level && t.source && data?.gates?.[t.id]?.next === "text";
  const description = (t: Row) =>
    t.title +
    " · " +
    (reviewOpen(t) ? (data?.gates?.[t.id]?.work
      ? tr("Source review","Révision") + " · @" + data.gates[t.id].work?.name
      : tr("Indexed · Review source","Indexé · Vérifier la source")) : labels[status(t)]) +
    (status(t) === "claimed"
      ? " @" + (data?.gates?.[t.id]?.work?.name ?? data?.work?.name)
      : "");
  return (
    <section className="progress-section">
      {controls}
      {city && (
        <a
          className="rankLink"
          href={"/jurisdictions/" + filter + "/" + city + "/#dependencies"}
        >
          {tr("See prerequisites", "Voir les prérequis")} →
        </a>
      )}{" "}
      <Link
        className="rankLink"
        href={
          "/contributors/?scope=" +
          (municipal ? "municipal" : "provincial") +
          "#local"
        }
      >
        {municipal
          ? tr("Municipal leaderboard", "Classement municipal")
          : tr("Provincial leaderboard", "Classement provincial")}{" "}
        →
      </Link>
      <p>
        {municipal
          ? tr(
              "Complete the shared prerequisites to unlock new city reviews.",
              "Terminez les prérequis communs pour débloquer les révisions municipales.",
            )
          : tr(
              "Open a Text card to review its indexed source. An accepted source review unlocks Rules, then each approval opens the next layer for that block.",
              "Ouvrez une fiche Texte pour vérifier sa source. La validation débloque les règles, puis chaque approbation ouvre le niveau suivant pour ce bloc.",
            )}{" "}
        {error &&
          (!municipal || city === "toronto") &&
          tr("Local review offline.", "Révision locale hors ligne.")}
      </p>
      <div className="split">
        <div className="panel">
          <div className="spread">
            {name}
            <b>
              {count(filtered, "done")}/{filtered.length}{" "}
              {tr("blocks", "blocs")}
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
            {
              <>
                {" "}
                · {count(filtered, "unclaimed")} {labels.unclaimed} ·{" "}
                {count(filtered, "claimed")} {labels.claimed}
              </>
            }
          </p>
          <p>
            {
              [
                !municipal ? tr("The text is indexed. Source reviews unlock Rules.", "Le texte est indexé. La vérification des sources débloque les règles.") : tr(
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
          {filtered.some(reviewOpen) && <h3>{tr("Source reviews", "Vérification des sources")}</h3>}
          {filtered
            .filter((t) => reviewOpen(t) || status(t) === "unclaimed" || status(t) === "claimed")
            .map((t) => (
              <Link className="blockRow" key={t.id} href={href(t)}>
                {description(t)} →{" "}
                <TaskCredit task={t} index={level} data={data} />
              </Link>
            ))}
        </div>
        <div className="panel ledger">
          <h3>
            {name}
            {province
              ? tr(" by law", " par loi")
              : municipal
                ? tr(" by city", " par ville")
                : tr(" by province", " par province")}
          </h3>
          {groups.map((s) => {
            const groupRows = filtered.filter((t) => groupId(t) === s);
            return (
              <details key={s} open={!!filter || s === groups[0]}>
                <summary>
                  {province ? s : group(s)}{" "}
                  <b>
                    {count(groupRows, "done")}/{groupRows.length}
                    {" · " +
                      count(groupRows, "unclaimed") +
                      " " +
                      labels.unclaimed}
                  </b>
                </summary>
                {groupRows.map((t) => (
                  <Link href={href(t)} key={t.id}>
                    {description(t)} →{" "}
                    <TaskCredit task={t} index={level} data={data} />
                  </Link>
                ))}
              </details>
            );
          })}
        </div>
      </div>
      {!municipal &&
        level === 0 &&
        (province || filter ? (
          <SourceIndex slug={province || filter} />
        ) : (
          <p>
            {tr(
              "Select a province above to search its complete Text index.",
              "Choisissez une province pour consulter son index complet.",
            )}
          </p>
        ))}
    </section>
  );
}
