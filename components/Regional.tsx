"use client";
import { useState, useEffect } from "react";
import { useCivic } from "./Civic";
import { jurName } from "@/lib/i18n";
import previews from "@/data/review.json";
import acts from "@/data/acts.json";
import Link from "next/link";
export default function Regional() {
  const { tr, lang, live, provinces, fmt } = useCivic();
  const [slug, choose] = useState("ontario"),
    [key, set] = useState("");
  const j = provinces.find((x) => x.slug === slug)!;
  const data = live.learned.find((x) => x.slug === slug);
  const reports: Record<string, string[][]> =
    (previews.regions as Record<string, Record<string, string[][]>>)[slug] ??
    {};
  const types: Record<string, string[]> = {
    internalUnmatched: [
      "faults-internal",
      "Unmatched links",
      "Renvois sans cible",
    ],
    duplicates: ["duplicates", "Duplicate IDs", "Doublons"],
    divergences: ["divergences", "EN / FR differences", "Écarts EN / FR"],
    defUnmatched: [
      "faults-defRefs",
      "Unmatched terms",
      "Termes sans définition",
    ],
    external: ["faults-external", "External references", "Renvois externes"],
    structural: ["structural", "Structure", "Structure"],
  };
  const [pos, select] = useState(0),
    [copied, copy] = useState(false);
  const faults = data?.faults.filter((f) => types[f.key] && f.count > 0) ?? [],
    active = faults.find((f) => f.key === key) ?? faults[0];
  const title = (k: string) => types[k][lang === "fr" ? 2 : 1];
  const file = active && types[active.key][0],
    rows = reports[file];
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const place = params.get("region");
    if (provinces.some((p) => p.slug === place)) {
      choose(place!);
      set(params.get("check") || "");
    }
  }, []);
  const report =
    data?.repoUrl +
    (rows ? "/blob/main/results/" + file + ".csv" : "/tree/main/results");
  function describe(r: string[]) {
    const nu = slug === "nunavut",
      sk = slug === "saskatchewan",
      on = slug === "ontario";
    const chapter = r[nu || sk ? 0 : 1].split("/").pop()!;
    const info = on
      ? (
          previews.details as Record<
            string,
            { name: string; url: string; quotes: (string | boolean)[][] }
          >
        )[file + chapter]
      : undefined;
    const kind = r[0].includes("regulation") ? "regulation" : "statute";
    const url = on
      ? "https://www.ontario.ca/laws/" + kind + "/" + chapter
      : slug === "manitoba"
        ? "https://web2.gov.mb.ca/laws/statutes/ccsm/" +
          chapter.toLowerCase().replace(/\.php$/, "") +
          ".php"
        : slug === "british-columbia"
          ? "https://www.bclaws.gov.bc.ca/civix/document/id/complete/statreg/" +
            chapter +
            "_01"
          : slug === "alberta"
            ? "https://kings-printer.alberta.ca/documents/Acts/" +
              chapter +
              ".pdf"
            : slug === "new-brunswick" && /^\d{4}, c\./.test(chapter)
              ? "https://laws.gnb.ca/" +
                (r[0].startsWith("fr") ? "fr" : "en") +
                "/document/cs/" +
                chapter.replace(", c.", "-")
              : report;
    const frURL = on
      ? "https://www.ontario.ca/fr/lois/" +
        (kind === "statute" ? "loi" : "reglement") +
        "/" +
        chapter
      : "";
    const site = (
      sk
        ? r[1] + ":" + r[2]
        : slug === "northwest-territories"
          ? r[2] + ":" + r[3]
          : nu && file === "faults-internal"
            ? r[2].split("|")[0]
            : r[2].replace("body|", "body:")
    )
      .replace(/^body:/, "§ ")
      .replace(/^sch(\d+):/, tr("Schedule $1 · § ", "Annexe $1 · § "));
    const name =
      info?.name && !info.name.includes("Ontario.ca")
        ? info.name
        : chapter.replace(/-/g, " ");
    return {
      chapter,
      name,
      url,
      frURL,
      site,
      target:
        nu && file === "faults-internal"
          ? r[2].split("|").pop() || ""
          : r[3] || "",
      quotes: info?.quotes ?? [],
    };
  }
  return (
    <>
      <div className="choices">
        {provinces.map((p) => (
          <button
            key={p.slug}
            aria-pressed={slug === p.slug}
            onClick={() => {
              choose(p.slug);
              set("");
              select(0);
            }}
          >
            {jurName(p.slug, p.name, lang)}
          </button>
        ))}
      </div>
      <h2>{jurName(slug, j.name, lang)}</h2>
      {data && active ? (
        <>
          <p>
            {fmt(data.sections)} {tr("sections", "articles")} ·{" "}
            {fmt(data.refsChecked)}{" "}
            {tr("references checked", "renvois vérifiés")}
          </p>
          <div className="auditKinds">
            {faults.map((f) => (
              <button
                key={f.key}
                aria-pressed={active === f}
                onClick={() => {
                  set(f.key);
                  select(0);
                  copy(false);
                }}
              >
                {title(f.key)}
                <strong>{fmt(f.count)}</strong>
              </button>
            ))}
          </div>
          <section className="casebook" key={slug + file}>
            <h3>{guides[active.key][lang === "fr" ? 1 : 0]}</h3>
            <p>{guides[active.key][lang === "fr" ? 3 : 2]}</p>
            {rows?.length > 1 ? (
              <>
                <div className="choices">
                  <button
                    disabled={!pos}
                    onClick={() => {
                      select(pos - 1);
                      copy(false);
                    }}
                  >
                    ←
                  </button>
                  <select
                    aria-label={tr("Review example", "Exemple")}
                    value={pos}
                    onChange={(e) => {
                      select(+e.target.value);
                      copy(false);
                    }}
                  >
                    {rows.slice(1).map((r, i) => (
                      <option key={i} value={i}>
                        {i + 1} / {rows.length - 1} · {describe(r).name}
                      </option>
                    ))}
                  </select>
                  <button
                    disabled={pos >= rows.length - 2}
                    onClick={() => {
                      select(pos + 1);
                      copy(false);
                    }}
                  >
                    →
                  </button>
                </div>
                {(() => {
                  const row = rows[pos + 1] ?? rows[1],
                    { name, chapter, site, target, quotes, url, frURL } =
                      describe(row);
                  const special = slug === "ontario" && chapter === "00c01";
                  const isDiff = file === "divergences",
                    dup = file === "duplicates",
                    term = file === "faults-defRefs",
                    external = file === "faults-external";
                  const federal =
                    external &&
                    acts.find((x) => x.en === target || x.fr === target);
                  const dest =
                    special && term
                      ? "https://laws-lois.justice.gc.ca/eng/acts/C-46/section-490.011.html"
                      : special && file === "faults-internal"
                        ? "https://www.ontario.ca/laws/statute/90f31#BK69"
                        : federal
                          ? "https://laws-lois.justice.gc.ca/eng/acts/" +
                            federal.code +
                            "/"
                          : /^https?:\/\/[^ ]+$/.test(target)
                            ? target
                            : "";
                  const second =
                    special && term
                      ? "Criminal Code · 490.011(1)"
                      : special && file === "faults-internal"
                        ? "Freedom of Information and Protection of Privacy Act · 42(1)(e)"
                        : target;
                  const missing = tr(
                    "No match recorded",
                    "Aucune correspondance",
                  );
                  const left = isDiff
                    ? "English"
                    : dup
                      ? tr("First occurrence", "Première occurrence")
                      : tr("Where to look", "Où chercher");
                  const right = isDiff
                    ? "Français"
                    : dup
                      ? tr("Repeated label", "Numéro répété")
                      : term
                        ? tr("Term to find", "Terme recherché")
                        : external
                          ? tr("Outside source", "Source externe")
                          : tr("Cited destination", "Destination citée");
                  const a = isDiff
                    ? slug === "nunavut"
                      ? row[2] === "en_only"
                        ? row[1].replace("|", " · § ")
                        : missing
                      : row[3] || missing
                    : site;
                  const b = isDiff
                    ? slug === "nunavut"
                      ? row[2] === "fr_only"
                        ? row[1].replace("|", " · § ")
                        : missing
                      : row[4] || missing
                    : dup
                      ? site
                      : term
                        ? "“" + target + "”"
                        : second;
                  const action =
                    special && file === "faults-internal"
                      ? tr(
                          "The passage names a different Act. Compare clause 42(1)(e) there. If it matches, reclassify this as a cross-Act citation and leave the wording alone.",
                          "Le passage cite une autre loi. Vérifiez son alinéa 42 (1) e). Si le renvoi est exact, corrigez son classement.",
                        )
                      : special && term
                        ? tr(
                            "Section 8 expressly points to the Criminal Code. Check the definition there before proposing a local definition.",
                            "L’article 8 renvoie au Code criminel. Vérifiez la définition dans ce code avant de proposer un ajout.",
                          )
                        : guides[active.key][lang === "fr" ? 5 : 4];
                  const source =
                    url + (quotes[0]?.[0] ? "#" + quotes[0][0] : "");
                  return (
                    <>
                      <h2>{name}</h2>
                      <div className="comparison">
                        {[a, b].map((v, i) => (
                          <div key={i}>
                            <small>{i ? right : left}</small>
                            <strong>{v}</strong>
                            {quotes[i] && !isDiff && (
                              <blockquote>
                                {String(quotes[i][1])
                                  .replace(/^…\S*\s/, "… ")
                                  .replace(/\s\S*…$/, " …")
                                  .split(target || "\0")
                                  .map((x, k) => (
                                    <span key={k}>
                                      {k > 0 && <mark>{target}</mark>}
                                      {x}
                                    </span>
                                  ))}
                              </blockquote>
                            )}
                            {i === 1 && special && isDiff && (
                              <p>
                                {tr(
                                  "The English text also mentions 490.011. Check whether the parser recognized that reference in both languages.",
                                  "Le texte anglais mentionne aussi 490.011. Vérifiez son extraction dans chaque langue.",
                                )}
                              </p>
                            )}
                            {i === 1 && special && term && (
                              <p>Criminal Code · § 490.011(1)</p>
                            )}
                            {i === 1 &&
                              special &&
                              file === "faults-internal" && (
                                <p>
                                  {tr(
                                    "Section 42 lists exceptions to restrictions on disclosure of personal information.",
                                    "L’article 42 énumère les exceptions aux restrictions sur la divulgation de renseignements personnels.",
                                  )}
                                </p>
                              )}
                            {i === 0 ? (
                              <a target="_blank" rel="noreferrer" href={source}>
                                {source === report
                                  ? tr(
                                      "Locate in audit file",
                                      "Voir le rapport",
                                    )
                                  : tr("Open source", "Voir la source")}{" "}
                                ↗
                              </a>
                            ) : isDiff && frURL ? (
                              <a href={frURL} target="_blank" rel="noreferrer">
                                Version française ↗
                              </a>
                            ) : dest ? (
                              <a href={dest} target="_blank" rel="noreferrer">
                                {tr("Compare destination", "Comparer la cible")}{" "}
                                ↗
                              </a>
                            ) : dup && !quotes[1] ? (
                              <p>
                                {tr(
                                  "The report repeats this number without a separate anchor. Search for its second use in the document.",
                                  "Le rapport ne fournit pas de second lien. Recherchez la deuxième occurrence dans le texte.",
                                )}
                              </p>
                            ) : null}
                          </div>
                        ))}
                      </div>
                      <p>
                        <b>{tr("What to verify", "Vérification à faire")}</b> ·{" "}
                        {action}
                      </p>
                      <div className="choices">
                        <button
                          onClick={async () => {
                            const text = [
                              title(active.key),
                              name,
                              left + " — " + a,
                              right + " — " + b,
                              action,
                              source,
                              frURL,
                              dest,
                              report,
                            ]
                              .filter(Boolean)
                              .join("\n");
                            try {
                              await navigator.clipboard.writeText(text);
                              copy(true);
                            } catch {
                              window.prompt("Copy", text);
                            }
                          }}
                        >
                          {copied
                            ? tr("Copied", "Copié")
                            : tr("Copy review note", "Copier la note")}
                        </button>
                        <a href={report}>
                          {tr("All findings", "Rapport complet")} ↗
                        </a>
                        <Link href={"/report/?jur="+slug}>
                          {tr("Submit evidence", "Envoyer une preuve")} →
                        </Link>
                      </div>
                    </>
                  );
                })()}
              </>
            ) : (
              <p>
                {tr(
                  "Only a total is available for this check. No individual examples were published in this sample.",
                  "Seul le total est disponible pour cette vérification.",
                )}{" "}
                <a href={report}>{tr("Open report", "Voir le rapport")} ↗</a>
              </p>
            )}
          </section>
        </>
      ) : (
        <p>
          {tr(
            "No audit report has been published yet.",
            "Aucun rapport publié pour le moment.",
          )}
        </p>
      )}
      <Link className="entry" href={"/jurisdictions/" + slug}>
        {tr("Coverage and contributors", "Couverture et contributeurs")} →
      </Link>
    </>
  );
}

const guides: Record<string, string[]> = {
  internalUnmatched: [
    "Does the citation lead to the right section?",
    "Le renvoi mène-t-il au bon article ?",
    "The checker looked inside this document and could not find the cited number. Another law or schedule may supply it.",
    "Le numéro est introuvable dans ce document. Il peut appartenir à une autre loi ou annexe.",
    "Read the sentence around the citation. Check the named Act and schedule. If the number changed, record the current provision and effective date.",
    "Lisez le renvoi dans son contexte. Vérifiez la loi et l’annexe. En cas de renumérotation, notez le nouvel article et la date.",
  ],
  defUnmatched: [
    "Where is this term defined?",
    "Où ce terme est-il défini ?",
    "The checker found the expression but no matching local definition.",
    "Le système a trouvé ce terme sans définition locale correspondante.",
    "Search the definitions for this Part, then check whether another law supplies the meaning. Record the exact clause.",
    "Cherchez dans les définitions de la partie puis dans les lois citées. Notez la disposition exacte.",
  ],
  duplicates: [
    "Do two provisions share a number?",
    "Deux dispositions portent-elles le même numéro ?",
    "The same label appeared more than once. Numbering can restart in schedules.",
    "Le même numéro apparaît plusieurs fois. La numérotation peut recommencer en annexe.",
    "Compare the headings and schedules. If the provisions belong to separate parts, update the index to include the parent heading.",
    "Comparez les titres et les annexes. Si les parties diffèrent, ajoutez le titre parent à l’index.",
  ],
  divergences: [
    "Do both language versions point to the same place?",
    "Les deux versions renvoient-elles à la même cible ?",
    "These are the references extracted from each edition. A blank match can be an extraction error.",
    "Voici les renvois extraits de chaque version. Une absence peut provenir de l’extraction.",
    "Compare editions from the same date. Search both texts for the number shown. If both contain it, report an indexing problem.",
    "Comparez les versions de la même date. Si le numéro figure dans les deux textes, signalez une erreur d’indexation.",
  ],
  external: [
    "Which other law is being cited?",
    "Quelle autre loi est citée ?",
    "This reference points outside the local collection. That alone is expected.",
    "Ce renvoi sort du recueil local. Cela peut être normal.",
    "Confirm the title, jurisdiction and version. Add a direct link if the target is valid. Flag a repeal only after checking the history.",
    "Confirmez le titre, le territoire et la version. Ajoutez un lien si la cible existe et vérifiez l’historique avant de signaler une abrogation.",
  ],
  structural: [
    "Compare the document structure",
    "Comparer la structure",
    "Check the headings.",
    "Vérifiez les titres.",
    "Compare versions.",
    "Comparez les versions.",
  ],
};
