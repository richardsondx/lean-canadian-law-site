"use client";
import { useState } from "react";
import { useCivic } from "./Civic";
import playgroundRules from "@/data/research-playground-rules.json";
import { labs } from "./Scenarios";
import { readable, sourceOnly } from "@/lib/readable";
import { storyRegistry as stories } from "@/lib/coverage-content";
import acts from "@/data/acts.json";
import { blockTitle } from "@/lib/i18n";

export default function Coverage({
  openBlock,
}: {
  openBlock: (id: string) => void;
}) {
  const { groups, tr, lang } = useCivic();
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
      ready: readable(b.id),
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
        story: stories.find((s) => s.act === a.code && s.block)?.key,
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
  const missing = (
    <span className="coverageMissing">
      {tr("Not yet available", "Pas encore disponible")}
    </span>
  );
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
            tr("Dedicated models", "Modèles dédiés"),
          ],
          [
            blocks.filter(b => sourceOnly(b.id) || Object.prototype.hasOwnProperty.call(playgroundRules, b.id)).length,
            blocks.length,
            tr("Semantica comparisons", "Comparaisons Semantica"),
          ],
          [
            insights,
            ready.length,
            tr("Explorer stories", "Récits dans Explorer"),
          ],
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
      {ready.some(b => sourceOnly(b.id)) && (
        <p><small>{tr("Published rules", "Règles publiées")} · {ready.filter(b => !sourceOnly(b.id)).length}/{blocks.length} · <button type="button" onClick={() => read("pcmltfr-compliance-program")}>{tr("FINTRAC §§ 156–157 · source text only", "CANAFE art. 156 et 157 · texte source uniquement")}</button></small></p>
      )}
      {expanded && (
        <div className="coverageBody">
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
                        missing
                      )}
                    </td>
                    <td>
                      {r.story ? (
                        <a href={"/explore/?story=" + r.story + "#stories"}>
                          ✓ {tr("View", "Voir")}
                        </a>
                      ) : (
                        missing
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
