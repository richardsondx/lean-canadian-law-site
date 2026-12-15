"use client";
import { useState } from "react";
import { useCivic } from "./Civic";
import { labs } from "./Scenarios";
import files from "@/data/rule-files.json";
import stories from "@/data/stories.json";
import acts from "@/data/acts.json";
import { blockTitle } from "@/lib/i18n";
import { useSemanticCoverage } from "./SemanticaCoverage";

export default function Coverage({
  openBlock,
}: {
  openBlock: (id: string) => void;
}) {
  const { groups, tr, lang } = useCivic();
  const { totals } = useSemanticCoverage();
  const [expanded, toggle] = useState(false),
    [catalog, scope] = useState(false),
    [filter, choose] = useState(0),
    [q, search] = useState("");
  const blocks = groups.flatMap((g) =>
    g.items.map((b) => ({
      code: g.code,
      id: b.id,
      name: blockTitle(b.id, b.title, lang),
      act: g.title,
      ready: files.includes(b.id),
      demo: labs[b.id] ? b.id : "",
      story: stories.find((s) => s.block === b.id)?.key,
    })),
  );
  const ready = blocks.filter((b) => b.ready);
  const demos = ready.filter((b) => b.demo).length,
    insights = ready.filter((b) => b.story).length;
  const rows = catalog
    ? acts.map((a) => ({
        code: a.code,
        id: "",
        name: a[lang],
        act: a.code,
        ready: ready.some((b) => b.code === a.code),
        demo: ready.find((b) => b.code === a.code && b.demo)?.id,
        story: stories.find((s) => s.act === a.code)?.key,
      }))
    : blocks;
  const filtered = rows.filter(
    (r) =>
      (!filter ||
        [false, !r.demo, !r.story, !!r.demo && !!r.story, !r.ready][filter]) &&
      (!catalog && filter > 0 && filter < 4 ? r.ready : true) &&
      [r.name, r.act, r.code, r.id]
        .join(" ")
        .toLowerCase()
        .includes(q.toLowerCase()),
  );
  function read(id: string) {
    openBlock(id);
    toggle(false);
    requestAnimationFrame(() =>
      document
        .querySelector(".reader article")
        ?.scrollIntoView({ block: "start" }),
    );
  }
  function gap(kind: string, title: string) {
    return (
      <a
        className="gap"
        href={
          "https://github.com/richardsondx/lean-canadian-law-site/issues/new?" +
          new URLSearchParams({
            title: kind + " · " + title,
            body: tr(
              "Who would use this?\n\nWhat question should it answer?\n\nSource and section\n",
              "Public visé\n\nQuestion à résoudre\n\nSource et article\n",
            ),
          })
        }
      >
        {tr("+ Suggest", "+ Proposer")} ↗
      </a>
    );
  }
  return (
    <section className="coverage">
      <button
        className="coverToggle"
        aria-expanded={expanded}
        onClick={() => toggle(!expanded)}
      >
        <strong>
          {tr("Coverage", "Couverture")} {expanded ? "−" : "+"}
        </strong>
        {[
          [
            ready.length,
            blocks.length,
            tr("Readable blocks", "Blocs lisibles"),
          ],
          [
            demos,
            ready.length,
            tr("Interactive examples", "Exemples interactifs"),
          ],
          [
            insights,
            ready.length,
            tr("Explorer stories", "Récits dans Explorer"),
          ],
          [totals.verified_at_declared_scope, totals.eligible_rules, tr("Semantica pilots", "Pilotes Semantica")],
        ].map(([n, total, name]) => (
          <span key={name}>
            {name}{" "}
            <b>
              {n}/{total}
            </b>
            <progress value={n} max={Number(total) || 1} />
          </span>
        ))}
      </button>
      {expanded && (
        <div className="coverageBody">
          <p><a href="/contribute/#semantica">{tr("See which interpretations Semantica checks", "Voir les interprétations vérifiées par Semantica")} →</a></p>
          <div className="choices">
            {[
              tr("Rule blocks", "Blocs de règles"),
              tr("All federal Acts", "Lois fédérales"),
            ].map((l, i) => (
              <button
                key={l}
                aria-pressed={catalog === !!i}
                onClick={() => {
                  scope(!!i);
                  choose(0);
                  search("");
                }}
              >
                {l} · {i ? acts.length : blocks.length}
              </button>
            ))}
          </div>
          <p>
            {catalog
              ? tr(
                  "An Act counts once if any part has a dedicated example or story.",
                  "Une loi compte une fois dès qu’une partie dispose d’un exemple ou d’un récit.",
                )
              : tr(
                  "Find readable blocks that still need a custom example or story. Citation maps and general charts are counted separately.",
                  "Repérez les blocs lisibles sans exemple ou récit dédié. Les cartes et graphiques généraux sont exclus.",
                )}
          </p>
          <input
            type="search"
            value={q}
            onChange={(e) => search(e.target.value)}
            placeholder={tr("Search coverage…", "Rechercher…")}
          />
          <select
            aria-label={tr("Coverage filter", "Filtre de couverture")}
            value={filter}
            onChange={(e) => choose(+e.target.value)}
          >
            {[
              tr("All", "Tout"),
              tr("Missing example", "Sans exemple"),
              tr("Missing story", "Sans récit"),
              tr("Both available", "Les deux disponibles"),
              tr("Awaiting rules", "Règles en attente"),
            ].map((l, i) => (
              <option value={i} key={l}>
                {l}
              </option>
            ))}
          </select>
          <small aria-live="polite">
            {filtered.length} {tr("results", "résultats")}
          </small>
          <div className="coverageScroll">
            <table className="compactGrid">
              <thead>
                <tr>
                  <th>{catalog ? tr("Act", "Loi") : tr("Block", "Bloc")}</th>
                  <th>{tr("Example", "Exemple")}</th>
                  <th>{tr("Story", "Récit")}</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((r) => (
                  <tr key={r.id || r.code}>
                    <td>
                      {!r.id ? (
                        <a href={"/explore/?act=" + r.code}>{r.name}</a>
                      ) : r.ready ? (
                        <button onClick={() => read(r.id)}>{r.name}</button>
                      ) : (
                        <a href={"/b/" + r.id + "/"}>{r.name} →</a>
                      )}
                      <small>
                        {r.act}
                        {!r.ready && tr(" · Awaiting rules", " · En attente")}
                      </small>
                    </td>
                    <td>
                      {r.demo ? (
                        <button onClick={() => read(r.demo!)}>
                          ✓ {tr("Try", "Essayer")}
                        </button>
                      ) : (
                        gap(
                          tr("Interactive example", "Exemple interactif"),
                          r.name,
                        )
                      )}
                    </td>
                    <td>
                      {r.story ? (
                        <a href={"/explore/?story=" + r.story + "#stories"}>
                          ✓ {tr("View", "Voir")}
                        </a>
                      ) : (
                        gap(tr("Explorer story", "Récit"), r.name)
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}
