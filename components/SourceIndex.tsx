"use client";
import { useEffect, useState } from "react";
import { useCivic } from "./Civic";
import pilots from "@/data/regional-blocks.json";
type Entry = { title: string; file: string; sections: string[] };
type Law = { review: string; code: string; en?: Entry; fr?: Entry };
export default function SourceIndex({
  slug,
  search,
  embedded = false,
}: {
  slug: string;
  search?: string;
  embedded?: boolean;
}) {
  const { lang, tr } = useCivic();
  const [rows, set] = useState<Law[]>([]),
    [error, fail] = useState(false),
    [q, query] = useState(""),
    [limit, more] = useState(15);
  const source = pilots.find((p) => p.slug === slug);
  useEffect(() => {
    let live = true;
    set([]);
    fail(false);
    query("");
    more(15);
    if (source)
      fetch("/indices/" + slug + ".json")
        .then((r) => r.json())
        .then((d) => {
          if (live) set(d);
        })
        .catch(() => {
          if (live) fail(true);
        });
    return () => {
      live = false;
    };
  }, [slug]);
  if (!source) return null;
  const normalize = (s: string) =>
    s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
  const found = rows.filter((r) =>
    normalize(
      [
        r.code,
        r.en?.title,
        r.fr?.title,
        r.en?.sections.join(" "),
        r.fr?.sections.join(" "),
      ].join(" "),
    ).includes(normalize((search ?? q).trim())),
  );
  return (
    <section className="block sourceIndex" id={embedded ? undefined : "index"}>
      <p className="kicker">{tr("Layer 01 · Text", "Niveau 01 · Texte")}</p>
      <h2>{tr("Source index", "Index des sources")}</h2>
      <p>
        {tr(
          "Search instrument titles and section identifiers. Paired languages share one entry. A section index alone does not establish a rule.",
          "Recherchez les titres et les numéros d’articles. Les versions linguistiques sont regroupées. Un index seul ne valide aucune règle.",
        )}
      </p>
      <div className="toolbar">
        {search === undefined && (
          <input
            type="search"
            aria-label={tr("Search the index", "Rechercher dans l’index")}
            placeholder={tr(
              "Act, regulation or code…",
              "Loi, règlement ou code…",
            )}
            value={q}
            onChange={(e) => {
              query(e.target.value);
              more(15);
            }}
          />
        )}
        <span>
          {error
            ? tr("Index unavailable", "Index indisponible")
            : rows.length
              ? found.length.toLocaleString(lang + "-CA") +
                " / " +
                rows.length.toLocaleString(lang + "-CA")
              : "…"}
        </span>
      </div>
      {found.slice(0, limit).map((r, i) => (
        <details key={r.code + i}>
          <summary>
            {(r[lang] || r.en || r.fr)?.title} <small>{r.code}</small>
          </summary>
          {search === undefined && (
            <p>
              {r.review === "split-decision"
                ? tr(
                    "Over 12 sections. Review the legal boundaries before splitting.",
                    "Plus de 12 articles. Vérifier le périmètre avant de subdiviser.",
                  )
                : r.review === "check-identities"
                  ? tr(
                      "Check group and rule identifiers before counting printed sections.",
                      "Vérifier les identifiants avant le décompte.",
                    )
                  : r.review === "no-sections"
                    ? tr("Section evidence pending.", "Articles en attente.")
                    : tr(
                        "Estimate rules and required definitions before drafting.",
                        "Estimer les règles et les définitions requises avant la rédaction.",
                      )}
            </p>
          )}
          {(["en", "fr"] as const).map((l) => {
            const v = r[l];
            if (!v) return null;
            return (
              <div key={l}>
                <a
                  href={
                    "https://github.com/richardsondx/" +
                    source.repo +
                    "/blob/" +
                    source.revision +
                    "/" +
                    v.file
                  }
                >
                  {l.toUpperCase()} · {v.title} ↗
                </a>
                <p>
                  {v.sections.length}{" "}
                  {tr("indexed identifiers", "identifiants indexés")} ·{" "}
                  {v.sections.join(", ")}
                </p>
              </div>
            );
          })}
        </details>
      ))}
      {limit < found.length && (
        <button className="btn secondary" onClick={() => more(limit + 30)}>
          {tr("Show more", "Voir plus")}
        </button>
      )}
    </section>
  );
}
