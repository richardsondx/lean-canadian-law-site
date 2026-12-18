"use client";
import SourceIndex from "./SourceIndex";
import Link from "next/link";
import { useState, useEffect } from "react";
import { useCivic } from "./Civic";
import { jurName } from "@/lib/i18n";
import { blocks, status as stage, taskLink } from "@/lib/regional-tasks";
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
  const { data, error } = useEvidence();
  const [filter, set] = useState("");
  const name = layerNames(tr)[level],
    municipal = scope === "municipal";
  const rows = blocks(lang === "fr", scope, province);
  useEffect(() => {
    const c = new URLSearchParams(location.search).get("city");
    const v = new URLSearchParams(location.search).get("filter") || c;
    if (v && rows.some((t) => t.slug === v)) set(v);
  }, [municipal]);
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
  const filtered = rows.filter((t) => !filter || filter === t.slug);
  type Row = (typeof rows)[number];
  const status = (t: Row) => stage(t, level, data);
  const href = (t: Row) =>
    taskLink(
      t,
      level,
      municipal ? "city" : province ? "province" : "contribute",
    ) + (filter ? "&filter=" + filter : "");
  if (!rows.length) return null;
  const count = (items: Row[], s: string) =>
    items.filter((t) => status(t) === s).length;
  const labels: Record<string, string> = {
    done: tr("Recorded", "Enregistré"),
    waiting: tr("Pending", "En attente"),
    claimed: tr("Claimed", "Réservé"),
    unclaimed: tr("Open", "Libre"),
  };
  const description = (t: Row) =>
    t.title +
    " · " +
    labels[status(t)] +
    (status(t) === "claimed" ? " @" + data?.work?.name : "");
  return (
    <section className="progress-section">
      <div className="regionalControls">
        {!province && (
          <select
            aria-label={municipal ? tr("City", "Ville") : "Province"}
            value={filter}
            onChange={(e) => {
              const q = new URL(location.href);
              q.searchParams.delete("city");
              if (e.target.value) q.searchParams.set("filter", e.target.value);
              else q.searchParams.delete("filter");
              history.replaceState(null, "", q);
              set(e.target.value);
            }}
          >
            <option value="">
              {municipal
                ? tr("All cities", "Toutes les villes")
                : tr("All provinces", "Toutes les provinces")}
            </option>
            {groups.map((s) => (
              <option key={s} value={s}>
                {group(s)}
              </option>
            ))}
          </select>
        )}
      </div>
      <p>
        {municipal
          ? tr(
              "Draft blocks only. No verified municipal evidence yet.",
              "Blocs provisoires uniquement. Aucune preuve municipale vérifiée.",
            )
          : tr(
              "Text records a pinned source or section index. Later layers count local reviewed merges only.",
              "Le texte indique une source ou un index fixé. Les autres niveaux comptent les intégrations locales vérifiées.",
            )}{" "}
        {error &&
          !municipal &&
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
          {filtered
            .filter((t) => status(t) === "unclaimed" || status(t) === "claimed")
            .map((t) => (
              <Link className="blockRow" key={t.id} href={href(t)}>
                {description(t)} →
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
          {groups
            .filter((s) => !filter || filter === s)
            .map((s) => {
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
                      {description(t)} →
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
