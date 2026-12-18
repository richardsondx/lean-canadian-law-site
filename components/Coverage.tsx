"use client";
import SemanticaCredit from "@/components/SemanticaCredit";
import type { useTables } from "./MeaningLab";
import { meaning } from "@/lib/meaning";
import { useState } from "react";
import { useCivic } from "./Civic";
import { labs } from "./Scenarios";
import files from "@/data/rule-files.json";
import { storyRegistry as stories } from "@/lib/coverage-content";
import acts from "@/data/acts.json";
import { blockTitle } from "@/lib/i18n";

export default function Coverage({
  openBlock, tables,
}: {
  tables: ReturnType<typeof useTables>;
  openBlock: (id: string) => void;
}) {
  const { tr, lang, live } = useCivic();
  const proofs = live.meaningCoverage ?? (tables.verified ? undefined : meaning());
  const verified = proofs?.verified ?? Object.values(tables.verified ?? {}).reduce((n,v) => n + v, 0);
  const [expanded, toggle] = useState(false),
    [catalog, scope] = useState(false),
    [filter, choose] = useState(0),
    [q, search] = useState("");
  const blocks = tables.groups.flatMap((g) =>
    g.items.map((b) => ({
      code: g.code,
      id: b.id,
      name: blockTitle(b.id, b.title, lang),
      act: g.title,
      ready: files.includes(b.id),
      count: tables.byBlock.get(b.id)?.length ?? 0,
      verified: proofs ? proofs.blocks[b.id]?.verified ?? 0 : tables.verified?.[b.id] ?? 0,
      run: tables.byBlock.has(b.id) ? b.id : "",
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
        count: blocks.reduce((n,b) => b.code === a.code ? n + b.count : n, 0),
        verified: blocks.reduce((n,b) => b.code === a.code ? n + b.verified : n, 0),
        run: blocks.find(b => b.code === a.code && b.run)?.id,
        ready: ready.some((b) => b.code === a.code),
        demo: ready.find((b) => b.code === a.code && b.demo)?.id,
        story: stories.find((s) => s.act === a.code && s.block)?.key,
      }))
    : blocks;
  const filtered = rows.filter(
    (r) =>
      (!filter ||
        [false, !r.demo, !r.story, !!r.demo && !!r.story, !r.ready, !!r.run][filter]) &&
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
          [blocks.filter(b => b.run).length, blocks.length, tr("Runnable blocks", "Blocs exécutables")],
          [blocks.reduce((n,b) => n + b.count, 0), verified, tr("Verified rules you can run", "Règles vérifiées exécutables")],
          [
            ready.length,
            blocks.length,
            tr("Readable blocks", "Blocs lisibles"),
          ],
          [
            demos,
            ready.length,
            tr("Custom examples", "Exemples dédiés"),
          ],
          [
            insights,
            ready.length,
            tr("Explorer stories", "Récits dans Explorer"),
          ],
        ].map(([n, total, name]) => (
          <span key={name}>
            <span>{name}</span>
            <b>{Number(n).toLocaleString(lang === "fr" ? "fr-CA" : "en-CA")} / {Number(total).toLocaleString(lang === "fr" ? "fr-CA" : "en-CA")}</b>
            <progress value={n} max={Number(total) || 1} />
          </span>
        ))}
      </button>
      <p className="tableNote" role="status">
        {tables.status === "loading" ? tr("Loading Lean results…", "Chargement des résultats Lean…") :
         tables.status === "failed" ? tr("Lean results unavailable.", "Résultats Lean indisponibles.") :
         !tables.byBlock.size ? tr("Guides will appear after contributors check them for clarity and accuracy.", "Les guides seront publiés après vérification de leur clarté et de leur exactitude.") :
         tr("Meaning powers the first two counts. Examples and stories are written separately.",
            "Les deux premiers chiffres proviennent de Sens. Les exemples et récits sont rédigés séparément.")}
        {!!tables.byBlock.size && <SemanticaCredit />}
        {tables.revision && <a title={tables.revision} href={"https://github.com/richardsondx/lean-canadian-law/tree/" + tables.revision}>
          {tables.status === "snapshot" ? tr("Saved Lean results", "Résultats Lean enregistrés") : tr("Lean source", "Source Lean")} ↗</a>}
      </p>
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
              tr("No reader text", "Sans texte dans la bibliothèque"),
              tr("Runnable Meaning", "Sens exécutable"),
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
                  <th>{tr("Run / verified", "Exécuter / vérifiées")}</th>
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
                      ) : r.ready || r.run ? (
                        <button onClick={() => read(r.id)}>{r.name}</button>
                      ) : (
                        <a href={"/b/" + r.id + "/"}>{r.name} →</a>
                      )}
                      <small>
                        {r.act}
                        {!r.ready && tr(" · No reader text", " · Texte indisponible")}
                      </small>
                    </td>
                    <td>
                      {r.run ? <button onClick={() => read(r.run!)}>
                        {tr("Run", "Exécuter")} {r.count}/{r.verified} →
                      </button> : r.verified ? "0/" + r.verified : "—"}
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
