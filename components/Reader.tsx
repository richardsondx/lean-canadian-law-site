"use client";
import { ResearchLibrary } from "./ResearchLibrary";
import { useState, useEffect } from "react";
import Link from "next/link";
import { Intro, useCivic } from "./Civic";
import { blockTitle, jurName } from "@/lib/i18n";
import acts from "@/data/acts.json";
import audit from "@/data/audit.json";
import files from "@/data/rule-files.json";
import CopyBox from "./CopyBox";
import { MeaningLab, useTables } from "./MeaningLab";
import Scenarios, { featuredLabs, labs } from "./Scenarios";
import paths from "@/data/paths.json";
import Coverage from "./Coverage";
import { LawHistory } from "./LawHistory";
import historyData from "@/data/law-dates.json";
import Regional from "./Regional";
import previews from "@/data/previews.json";
const { samples } = previews;
const verifiedExamples = [
  samples.filter((x) => x[0] === "table").slice(1),
  samples.filter((x) => x[0] === "def"),
];

const norm = (v: string) =>
  v
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
function Source({ code }: { code: string }) {
  return (
    <div className="choices">
      {["EN", "FR"].map((l) => (
        <a
          key={l}
          href={
            "https://laws-lois.justice.gc.ca/" +
            (l === "EN" ? "eng/acts/" : "fra/lois/") +
            encodeURIComponent(code) +
            "/"
          }
        >
          Justice Canada · {l} ↗
        </a>
      ))}
    </div>
  );
}
function Choices({
  items,
  value,
  change,
}: {
  items: string[];
  value: number;
  change: (n: number) => void;
}) {
  return (
    <div className="choices">
      {items.map((name, i) => (
        <button key={name} aria-pressed={value === i} onClick={() => change(i)}>
          {name}
        </button>
      ))}
    </div>
  );
}
const regional = [
  [
    "ontario",
    "Employment Standards Act, 2000",
    "Loi de 2000 sur les normes d’emploi",
    "https://www.ontario.ca/laws/statute/00e41",
  ],
  [
    "ontario",
    "Residential Tenancies Act, 2006",
    "Loi de 2006 sur la location à usage d’habitation",
    "https://www.ontario.ca/laws/statute/06r17",
  ],
  [
    "british-columbia",
    "Residential Tenancy Act",
    "",
    "https://www.bclaws.gov.bc.ca/civix/document/id/complete/statreg/02078_01",
  ],
  [
    "british-columbia",
    "Employment Standards Act",
    "",
    "https://www.bclaws.gov.bc.ca/civix/document/id/complete/statreg/00_96113_01",
  ],
  [
    "alberta",
    "Employment Standards Code",
    "",
    "https://www.canlii.org/en/ab/laws/stat/rsa-2000-c-e-9/latest/rsa-2000-c-e-9.html",
  ],
  [
    "manitoba",
    "The Employment Standards Code",
    "Code des normes d’emploi",
    "https://web2.gov.mb.ca/laws/statutes/ccsm/e110.php",
  ],
  [
    "new-brunswick",
    "Employment Standards Act",
    "Loi sur les normes d’emploi",
    "https://laws.gnb.ca/en/document/cs/E-7.2",
  ],
];
export function Statutes() {
  const { tr, lang, groups, live } = useCivic();
  const [q, query] = useState(""),
    [filter, set] = useState(0),
    [id, pick] = useState(""),
    [region, choose] = useState("");
  const rows = [
    ...historyData.events.filter(e => e.kind === "repeal" && !acts.some(a => a.code === e.code))
      .map(e => ({ code: e.code, ...e.title, slug: "federal", url: "" })),
    ...acts.map((a) => ({ ...a, slug: "federal", url: "" })),
    ...regional.map(([slug, en, fr, url]) => ({
      slug,
      en,
      fr: fr || en,
      code: slug + " · " + en,
      url,
    })),
  ];
  const jurisdiction = (slug: string) =>
    jurName(
      slug,
      live.jurisdictions.find((j) => j.slug === slug)?.name || slug,
      lang,
    );
  const results = rows
    .map((a) => ({
      ...a,
      group: groups.find((g) => g.code === a.code),
      issues: audit.flat().filter((r) => r[1] === a.code),
    }))
    .filter(
      (a) =>
        (!region || a.slug === region) &&
        (!filter || (filter === 1 ? a.group?.rules : a.issues.length)) &&
        norm([a.en, a.fr, a.code, jurisdiction(a.slug)].join(" ")).includes(
          norm(q),
        ),
    )
    .sort((a, b) => (b.group?.rules || 0) - (a.group?.rules || 0));
  const current = results.find((a) => a.code === id) ?? results[0];
  return (
    <div className="wrap reader">
      <Intro
        tag={tr("Statutes", "Lois")}
        title={tr(
          "Look up a federal or provincial statute",
          "Chercher une loi fédérale ou provinciale",
        )}
        description={tr(
          "Search the federal catalogue and selected provincial statutes by title or chapter.",
          "Cherchez par titre ou chapitre dans le catalogue fédéral et une sélection de lois provinciales.",
        )}
      />
      <div className="toolbar">
        <input
          type="search"
          placeholder={tr("Search titles or chapters…", "Titre ou chapitre…")}
          value={q}
          onChange={(e) => query(e.target.value)}
        />
        <Choices
          items={[
            tr("All statutes", "Toutes les lois"),
            tr("Computable rules", "Règles codées"),
            tr("Audit flags", "Signalements"),
          ]}
          value={filter}
          change={set}
        />
        <select
          aria-label={tr("Jurisdiction", "Territoire")}
          onChange={(e) => choose(e.target.value)}
        >
          <option value="">
            {tr("All jurisdictions", "Toutes les régions")}
          </option>
          {Array.from(new Set(rows.map((r) => r.slug))).map((s) => (
            <option key={s} value={s}>
              {jurisdiction(s)}
            </option>
          ))}
        </select>
      </div>
      {current ? (
        <div className="split">
          <div className="listing">
            {results.map((a) => (
              <button
                key={a.code}
                aria-pressed={a === current}
                onClick={() => pick(a.code)}
              >
                {a[lang]}
                <small>
                  {jurisdiction(a.slug)} {a.url ? "" : a.code}{" "}
                  {a.group
                    ? " · " + a.group.rules + tr(" rules", " règles")
                    : ""}
                </small>
              </button>
            ))}
          </div>
          <article className="panel">
            <small>
              {current.url ? jurisdiction(current.slug) : current.code}
            </small>
            <h2>{current[lang]}</h2>
            {!current.url && <LawHistory code={current.code} />}
            {current.en !== current.fr && (
              <p>
                <em>{current[lang === "en" ? "fr" : "en"]}</em>
              </p>
            )}
            {current.url ? (
              <>
                <a href={current.url}>{tr("Read statute", "Lire la loi")} ↗</a>{" "}
                ·{" "}
                <Link href={"/jurisdictions/" + current.slug}>
                  {jurisdiction(current.slug)} →
                </Link>
              </>
            ) : (
              historyData.events.some(e => e.code === current.code && e.kind === "repeal")
                ? <a href="https://laws-lois.justice.gc.ca/eng/RepealedStatutes/RepealedStatutes.html">{tr("Repealed statutes", "Lois abrogées")} ↗</a>
                : <Source code={current.code} />
            )}
            {!!current.issues.length && (
              <p>
                <Link href={"/audit?code=" + encodeURIComponent(current.code)}>
                  {current.issues.length} {tr("audit flags", "signalements")} →
                </Link>
              </p>
            )}
            {current.group?.items.map((b) => (
              <Link
                className="entry"
                key={b.id}
                href={
                  files.includes(b.id) ? "/library?block=" + b.id : "/b/" + b.id
                }
              >
                {blockTitle(b.id, b.title, lang)} →
              </Link>
            ))}
          </article>
        </div>
      ) : (
        <p>{tr("No matching statutes", "Aucune loi trouvée")}</p>
      )}
    </div>
  );
}
const postalNote = {
  en: "The two files name the Post Office Savings Bank Regulations. The English citation uses page 2561 and the French citation uses page 2802.",
  fr: "Les deux fichiers désignent le Règlement de la Caisse d’épargne postale. Le texte anglais cite la page 2561 et le français la page 2802.",
};
const structuralNotes: Record<string, { en: string; fr: string }> = {
  "C.R.C. 1955, p. 2561": postalNote,
  "C.R.C. 1955, p. 2802": postalNote,
  "C.R.C., c. 1171": {
    en: "The English label reads “260. 1” immediately before a pipe measurement. The French label reads “260”.",
    fr: "Le numéro anglais « 260. 1 » précède une mesure de tuyau. Le numéro français est « 260 ».",
  },
  "SI/2015-114": {
    en: "Check the placement of the first item in Schedule I and its label in each language.",
    fr: "Vérifier la position et le numéro du premier élément de l’annexe I dans les deux langues.",
  },
  "SOR/2019-286": {
    en: "The English XML nests an additional schedule element in Schedule 3.",
    fr: "Le XML anglais contient un élément d’annexe supplémentaire dans l’annexe 3.",
  },
};

export function Audit() {
  const { tr, fmt, live, lang: liveLang } = useCivic();
  const [tab, switchTab] = useState(0),
    [index, set] = useState(1),
    [code, pick] = useState("");
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (params.get("region")) switchTab(1);
    const id = params.get("code");
    if (id) {
      const n = audit.findIndex((rows) => rows.some((r) => r[1] === id));
      if (n >= 0) {
        set(n);
        pick(id);
      } else {
        const correction = historyData.events.find(e => e.kind === "correction" && e.code === id);
        if (correction) location.replace("/contribute/#" + correction.id);
      }
    }
  }, []);
  const s = live.federalPicture.layers.structural;
  const passed =
    index === 3
      ? s.tablesResolved === s.tablesTotal
      : index === 4 && s.definitionsClosed === s.definitionsTotal;
  const labels = [
    tr("Broken internal links", "Renvois internes rompus"),
    tr("EN / FR structure to review", "Structure EN / FR à vérifier"),
    tr("Duplicate section IDs", "Identifiants en double"),
    tr("Tables resolved", "Tableaux résolus"),
    tr("Definitions resolved", "Définitions résolues"),
  ];
  const rows = audit[index] ?? verifiedExamples[index - 3],
    codes = Array.from(new Set(rows.map((r) => r[1]))),
    id = codes.includes(code) ? code : codes[0];
  const names = [
    "faults-internal.csv",
    "divergences.csv",
    "duplicates.csv",
    "counts.json",
    "counts.json",
  ];
  return (
    <div className="wrap reader">
      <Intro
        tag={tr("Law audit", "Audit des lois")}
        title={tr(
          "What the checks found in Canadian law",
          "Résultats de la vérification des lois",
        )}
        description={tr(
          "Inspect the project’s records. A flagged reference may reflect the source format or indexing and needs human review.",
          "Consultez les résultats du projet. Un signalement peut venir du format ou de l’indexation et exige un examen humain.",
        )}
      />
      <Choices
        value={tab}
        change={switchTab}
        items={[
          tr("Federal audit", "Audit fédéral"),
          tr("Provinces and territories", "Provinces et territoires"),
        ]}
      />
      {tab ? (
        <Regional />
      ) : (
        <>
          {index === 1 && <p>{tr(
            `${audit[1].length} English–French comparisons need review. Differences in numbering, citations or layout can trigger a flag.`,
            `${audit[1].length} comparaisons entre les versions anglaise et française restent à vérifier. La numérotation, les références ou la présentation peuvent expliquer un signalement.`,
          )}</p>}
          <div className="columns">
            {[
              ...audit.map((r) => r.length),
              s.tablesResolved,
              s.definitionsClosed,
            ].map((n, i) => (
              <button
                key={i}
                aria-pressed={i === index}
                onClick={() => {
                  set(i);
                  pick("");
                }}
              >
                <strong>{fmt(n)}</strong>
                {audit[i]
                  ? audit[i].slice(0, [8, 6, 4][i]).map((r, j) => (
                      <span key={j}>
                        {r[1]} ·{" "}
                        {(i === 1 ? r[3] || r[4] || r[2] : r[2]).replace(
                          "body:",
                          "",
                        )}
                      </span>
                    ))
                  : verifiedExamples[i - 3]
                      .slice(0, i === 3 ? 10 : 12)
                      .map((v, k) => (
                        <span className="verified" key={k}>
                          {i === 3 ? v[3] : v[1] + " · " + v[3]}
                        </span>
                      ))}
                <b>{labels[i]}</b>
              </button>
            ))}
          </div>
          <div className={passed ? "panel cleared" : "panel"}>
            <h3>
              {passed && "✓ "}
              {labels[index]}
            </h3>
            {index > 2 ? (
              <>
                {passed ? (
                  <>
                    <b className="ok">
                      {tr(
                        "Check passed · No action needed",
                        "Vérification réussie · Aucune action requise",
                      )}
                    </b>
                    <p>
                      {index === 3
                        ? tr(
                            "The checker matched all table references in its federal scope. These examples show which provisions the Access to Information Act lists in Schedule II.",
                            "Le vérificateur a résolu les renvois des tableaux dans son périmètre fédéral. Voici les dispositions de l’annexe II de la Loi sur l’accès à l’information.",
                          )
                        : tr(
                            "The checker matched all in-scope terms to federal definitions. Select an Act to read examples.",
                            "Les termes visés ont été associés aux définitions fédérales. Choisissez une loi pour voir des exemples.",
                          )}
                    </p>
                  </>
                ) : (
                  <p>
                    {tr(
                      "Some references still need review.",
                      "Certains renvois restent à vérifier.",
                    )}
                  </p>
                )}
              </>
            ) : (
              <>
                <a
                  href={
                    "https://github.com/richardsondx/lean-canadian-law/blob/main/results/" +
                    names[index]
                  }
                >
                  {names[index]} ↗
                </a>{" "}
                ·{" "}
                <Link href="/report">
                  {tr("Report an issue", "Signaler un problème")}
                </Link>
              </>
            )}
            {id ? (
              <div className="split">
                <div className="listing">
                  {codes.map((c) => (
                    <button
                      key={c}
                      aria-pressed={c === id}
                      onClick={() => pick(c)}
                    >
                      {acts.find((a) => a.code === c)?.[liveLang] ?? c}
                    </button>
                  ))}
                </div>
                <div>
                  <h2>{acts.find((x) => x.code === id)?.[liveLang] ?? id}</h2>
                  {index === 1 && <p>{structuralNotes[id]?.[liveLang]}</p>}
                  {samples
                    .filter((r) => r[0] === String(index) && r[1] === id)
                    .map((r, k) => (
                      <blockquote key={k}>
                        <small>
                          {id} · {r[2]} {r[3] && " → " + r[3]}
                        </small>
                        <p>…{r[4]}…</p>
                        <a
                          href={
                            "https://github.com/justicecanada/laws-lois-xml/blob/main/" +
                            (r[2].startsWith("fr") ? "fra/lois" : "eng/acts") +
                            "/" +
                            id +
                            ".xml"
                          }
                        >
                          Justice Canada XML ↗
                        </a>
                      </blockquote>
                    ))}
                  {index < 3 && (
                    <CopyBox
                      compact
                      text={[
                        labels[index] + " · " + id,
                        ...rows
                          .filter((r) => r[1] === id)
                          .map((r) => r.join(" | ")),
                        "https://github.com/richardsondx/lean-canadian-law/blob/main/results/" +
                          names[index],
                      ].join("\n")}
                    />
                  )}
                  {(index > 2 ||
                    rows.some((r) => r[1] === id && r[0].includes("acts"))) && (
                    <Source code={id} />
                  )}
                  {rows
                    .filter((r) => r[1] === id)
                    .map((r, i) => (
                      <p className="entry" key={i}>
                        {index > 2 ? (
                          <>
                            <strong>
                              ✓{" "}
                              {index === 3
                                ? (acts.find((a) => a.en === r[3])?.[
                                    liveLang
                                  ] ?? r[3])
                                : r[3]}
                            </strong>
                            <br />
                            {index === 4 && "§ " + r[2] + " · "}
                            {r[4]}
                            {index === 4 && r[4].length >= 220 ? "…" : ""}
                          </>
                        ) : index === 1 ? (
                          r[2] +
                          " · EN " +
                          (r[3] || "—") +
                          " / FR " +
                          (r[4] || "—")
                        ) : (
                          r[0] + " · " + r[2] + (r[3] ? " → " + r[3] : "")
                        )}
                      </p>
                    ))}
                </div>
              </div>
            ) : (
              <p>
                {index === 3
                  ? s.tablesResolved + " / " + s.tablesTotal
                  : s.definitionsClosed + " / " + s.definitionsTotal}{" "}
                · {tr("Federal scope", "Portée fédérale")}
              </p>
            )}
          </div>
        </>
      )}
    </div>
  );
}
type Rule = {
  id: string;
  provision: string;
  statement: string;
  quote: string;
  conditions: unknown[];
  overrides: unknown[];
};
function detail(v: unknown) {
  if (typeof v === "string") return v;
  const o = v as Record<string, string>;
  return o?.note || o?.words || JSON.stringify(v);
}
function RulePanel({
  id,
  explore,
  rule,
  choose,
}: {
  id: string;
  explore: boolean;
  rule: string;
  choose: (v: string) => void;
}) {
  const { tr } = useCivic(),
    [rules, save] = useState<Rule[]>([]),
    [term, search] = useState(""),
    [copied, copy] = useState(false),
    [error, fail] = useState(false);
  useEffect(() => {
    let current = true;
    fetch("/rules/" + id + ".json")
      .then((r) => r.json())
      .then((a: Rule[]) => {
        if (current) save(a);
      })
      .catch(() => fail(true));
    return () => {
      current = false;
    };
  }, [id]);
  const topics = (paths as Record<string, string[][]>)[id];
  const [pin, compare] = useState<string>("");
  const [topic, filterTopic] = useState("");
  const options = rules.filter(
    (x) =>
      !topic || x.provision === topic || x.provision.split("(")[0] === topic,
  );
  const pinned = rules.find((x) => x.id === pin);
  const r =
    rules.find((x) => x.id === rule) ??
    rules.find((x) => x.id === labs[id]?.[2]) ??
    rules.find((x) => x.provision.split("(")[0] === topics?.[0][0]) ??
    rules.find((x) => x.conditions.length && x.overrides.length) ??
    rules.find((x) => x.conditions.length) ??
    rules[0];
  if (rules.length && rule && !rules.some(item => item.id === rule)) {
    return <p>{tr("This provision is missing from the reader. Use the official Act above.",
      "Cette disposition manque dans le lecteur. Consultez la loi officielle ci-dessus.")}</p>;
  }
  if (!r)
    return (
      <p>
        {error
          ? tr("Rules unavailable", "Règles indisponibles")
          : tr("Loading…", "Chargement…")}
      </p>
    );
  const hits = rules.filter((x) =>
    norm(x.provision + " " + x.statement + " " + x.quote).includes(norm(term)),
  );
  const position = rules.indexOf(r);
  const related = rules.filter(
    (x) =>
      x !== r &&
      (x.provision.split("(")[0] === r.provision.split("(")[0] ||
        r.overrides.some(
          (v) => (v as { target?: string })?.target === x.provision,
        )),
  );
  const prompts: Record<string, string[][]> = {
    "pilot-cc": [
      [
        "motor vehicle",
        "What counts as a motor vehicle?",
        "Qu’est-ce qu’un véhicule à moteur ?",
      ],
      [
        "indictment",
        "What does indictment include?",
        "Que comprend l’acte d’accusation ?",
      ],
    ],
    "ita-ccb": [
      ["eligible individual", "Who can apply?", "Qui peut faire une demande ?"],
      [
        "adjusted income",
        "Which income counts?",
        "Quel revenu est pris en compte ?",
      ],
    ],
    "eta-charging-place-of-supply": [
      [
        "business",
        "What counts as a business?",
        "Qu’est-ce qu’une entreprise ?",
      ],
      [
        "province",
        "Where is the supply made?",
        "Où la fourniture est-elle effectuée ?",
      ],
    ],
    "ita-anti-avoidance": [
      [
        "tax benefit",
        "What is a tax benefit?",
        "Qu’est-ce qu’un avantage fiscal ?",
      ],
      ["misuse", "When does misuse matter?", "Quand y a-t-il abus ?"],
    ],
  };
  const select = (v: string) => {
    search("");
    copy(false);
    choose(v);
  };
  const label = (x: Rule) =>
    "§ " +
    x.provision +
    " · " +
    x.statement.slice(0, 100) +
    (x.statement.length > 100 ? "…" : "");
  return (
    <>
      {topics && (
        <section className="pathfinder">
          <h3>
            {tr("Which part matters to you?", "Quelle partie vous concerne ?")}
          </h3>
          <div className="choices">
            {topics.map(([section, name]) => (
              <button
                key={section}
                aria-pressed={section === topic}
                onClick={() => {
                  const first = rules.find(
                    (x) =>
                      x.provision === section ||
                      x.provision.split("(")[0] === section,
                  );
                  if (first) {
                    filterTopic(section);
                    select(first.id);
                  }
                }}
              >
                {name} · § {section}
              </button>
            ))}
          </div>
          {topic && (
            <div className="listing matches">
              {options.map((x) => (
                <button
                  key={x.id}
                  aria-pressed={x === r}
                  onClick={() => select(x.id)}
                >
                  {label(x)}
                </button>
              ))}
            </div>
          )}
          <div className="choices">
            <button onClick={() => compare(pin ? "" : r.id)}>
              {pin
                ? tr("Clear comparison", "Effacer")
                : tr(
                    "Pin § " + r.provision + " to compare",
                    "Comparer avec l’article " + r.provision,
                  )}
            </button>
            {pin === r.id &&
              tr(
                "Choose another provision above.",
                "Choisissez une autre disposition.",
              )}
          </div>
          {pinned && pinned !== r && (
            <div className="comparison">
              {[pinned, r].map((x) => (
                <div key={x.id}>
                  <strong>§ {x.provision}</strong>
                  {x.statement}
                  <blockquote>{x.quote}</blockquote>
                </div>
              ))}
            </div>
          )}
        </section>
      )}
      <div className="choices">
        {prompts[id]?.map(([q, en, fr]) => (
          <button key={q} onClick={() => search(q)}>
            {tr(en, fr)}
          </button>
        ))}
      </div>
      <input
        type="search"
        placeholder={tr(
          "Find a section or phrase in this law…",
          "Chercher un article ou un terme anglais…",
        )}
        value={term}
        onChange={(e) => search(e.target.value)}
      />
      {term && (
        <div className="listing matches">
          {hits.length
            ? hits.map((x) => (
                <button key={x.id} onClick={() => select(x.id)}>
                  {label(x)}
                </button>
              ))
            : tr("No matching rules", "Aucune règle trouvée")}
        </div>
      )}
      <select
        aria-label={tr("Provision", "Disposition")}
        value={r.id}
        onChange={(e) => select(e.target.value)}
      >
        {rules.map((x) => (
          <option key={x.id} value={x.id}>
            {label(x)}
          </option>
        ))}
      </select>
      <div className="choices">
        <button
          disabled={!position}
          onClick={() => select(rules[position - 1].id)}
        >
          ←
        </button>
        {position + 1} / {rules.length}
        <button
          disabled={position === rules.length - 1}
          onClick={() => select(rules[position + 1].id)}
        >
          →
        </button>
        <button
          onClick={async () => {
            const url = new URL("/library/", location.origin);
            url.searchParams.set("block", id);
            url.searchParams.set("rule", r.id);
            try {
              await navigator.clipboard.writeText(url.href);
              copy(true);
              setTimeout(() => copy(false), 1800);
            } catch {
              window.prompt(tr("Copy link", "Copier le lien"), url.href);
            }
          }}
        >
          {copied
            ? tr("Copied", "Copié")
            : tr("Copy section link", "Copier le lien")}
        </button>
        <Link
          href={
            "/report/?jur=federal&block=" +
            encodeURIComponent(id) +
            "&rule=" +
            encodeURIComponent(r.id)
          }
        >
          {tr("Report this provision", "Signaler cette disposition")} ↗
        </Link>
      </div>
      <h3>
        § {r.provision} · {r.id}
      </h3>
      <div className="outcome">
        <small>
          {tr(
            "Project interpretation · not legal advice",
            "Interprétation du projet · aucun avis juridique",
          )}
        </small>
        <p>{r.statement}</p>
      </div>
      <div className={explore ? "panels" : ""}>
        {[
          [tr("Source excerpt", "Extrait original"), [r.quote]],
          [
            tr("How the rule is structured", "Structure de la règle"),
            r.conditions,
          ],
          [
            tr("Overrides and exceptions", "Dérogations et exceptions"),
            r.overrides,
          ],
        ]
          .filter(([, list]) => (list as unknown[]).length)
          .map(([label, list]) => (
            <div className="panel" key={String(label)}>
              <small>
                {String(label)} · {r.provision}
              </small>
              {(list as unknown[]).length ? (
                list === r.conditions ? (
                  <ul>
                    {r.conditions.map((item, i) => (
                      <li key={i}>{detail(item)}</li>
                    ))}
                  </ul>
                ) : (
                  (list as unknown[]).map((v, i) => <p key={i}>{detail(v)}</p>)
                )
              ) : (
                <p>{tr("None recorded", "Aucune indication")}</p>
              )}
            </div>
          ))}
      </div>

      {!!related.length && (
        <details>
          <summary>
            {tr("Related provisions", "Dispositions connexes")} (
            {related.length})
          </summary>
          <div className="listing">
            {related.map((x) => (
              <button key={x.id} onClick={() => select(x.id)}>
                {label(x)}
              </button>
            ))}
          </div>
        </details>
      )}
    </>
  );
}
export function Library({ explore = false }: { explore?: boolean }) {
  const { tr, lang, live } = useCivic(),
    [id, set] = useState(explore ? "ita-cwb" : ""),
    [q, query] = useState("");
  const [rule, setRule] = useState("");
  function navigate(block: string, ref = "") {
    set(block);
    setRule(ref);
    const url = new URL(location.href);
    url.searchParams.set("block", block);
    if (ref) url.searchParams.set("rule", ref);
    else url.searchParams.delete("rule");
    history.pushState(null, "", url.href);
  }
  useEffect(() => {
    function restore() {
      const params = new URLSearchParams(location.search);
      set(params.get("block") || (explore ? "ita-cwb" : ""));
      setRule(params.get("rule") || "");
      query("");
    }
    restore();
    window.addEventListener("popstate", restore);
    return () => window.removeEventListener("popstate", restore);
  }, []);
  const tables = useTables(!explore);
  // Count verification independently of editorial approval and custom examples.
  const verifiedRules = (block: string) => live.meaningCoverage
    ? live.meaningCoverage.blocks[block]?.verified ?? 0
    : tables.verified?.[block] ?? 0;
  const options = tables.groups
    .flatMap((g) =>
      g.items
        .filter((b) => files.includes(b.id) || tables.guides.has(b.id))
        .map((b) => ({ b, g, name: blockTitle(b.id, b.title, lang) })),
    )
    .filter((x) =>
      norm(
        x.name + " " + (tables.guides.get(x.b.id)?.map(r => r.rule).join(" ") ?? "") + " " + x.g.title + " " + (labs[x.b.id]?.join(" ") ?? ""),
      ).includes(norm(q)),
    );
  const order = Object.keys(featuredLabs);
  options.sort(
    (a, b) =>
      (featuredLabs[a.b.id] ? order.indexOf(a.b.id) : 999) -
      (featuredLabs[b.b.id] ? order.indexOf(b.b.id) : 999),
  );
  const selected = options.find((o) => o.b.id === id) ??
    (!id ? options.find(o => tables.byBlock.has(o.b.id)) : undefined) ?? options[0];
  useEffect(() => {
    if (q && selected && selected.b.id !== id) {
      const url = new URL(location.href);
      url.searchParams.set("block", selected.b.id);
      url.searchParams.delete("rule");
      history.replaceState(null, "", url.href);
      setRule("");
      set(selected.b.id);
    }
  }, [q, id, selected]);
  return (
    <div className="wrap reader">
      <Intro
        tag={
          explore
            ? tr("Explore", "Explorer")
            : tr("Law Library", "Bibliothèque")
        }
        title={
          explore
            ? tr("How provisions connect", "Les liens entre les dispositions")
            : tr("Interactive Law Library", "Bibliothèque interactive")
        }
        description={tr(
          "Change the facts and compare the results. These examples illustrate individual rules, not personal legal or tax advice.",
          "Modifiez les faits pour comparer les résultats. Ces exemples ne constituent pas un avis juridique ou fiscal.",
        )}
      />
      {!explore && (
        <p style={{ margin: "0 0 24px", padding: "16px 20px", background: "var(--surface)" }}>
          <strong>{tr("Federal bills", "Projets de loi fédéraux")} · </strong>
          <Link style={{ textDecoration: "underline" }} href="/bills/">
            {tr("Explore a bill with ChatGPT or Claude", "Explorer un projet de loi avec ChatGPT ou Claude")} →
          </Link>
        </p>
      )}
      {!explore && <p style={{marginBottom:24}}><Link style={{textDecoration:"underline"}} href="/statutes/">{tr("Find a statute by title or chapter", "Trouver une loi par titre ou chapitre")} →</Link></p>}
      {!explore && <ResearchLibrary />}
      {!explore && (
        <Coverage tables={tables}
          openBlock={(v) => {
            query("");
            navigate(v);
          }}
        />
      )}
      {explore ? (
        <Choices
          items={[
            tr("Tax avoidance", "Évitement fiscal"),
            tr("Child benefit", "Allocation pour enfants"),
            tr("Pension eligibility", "Admissibilité à la pension"),
          ]}
          value={[
            "ita-anti-avoidance",
            "ita-ccb",
            "oas-pension-eligibility-amount",
          ].indexOf(id)}
          change={(i) =>
            navigate(
              [
                "ita-anti-avoidance",
                "ita-ccb",
                "oas-pension-eligibility-amount",
              ][i],
            )
          }
        />
      ) : (
        <input
          type="search"
          placeholder={tr("Filter laws…", "Filtrer les lois…")}
          value={q}
          onChange={(e) => query(e.target.value)}
        />
      )}
      {selected ? (
        <div className={explore ? "" : "split"}>
          {!explore && (
            <div className="libraryCards">
              {options.some(o => verifiedRules(o.b.id) > 0) && (
                <div className="verificationKey">
                  <span aria-hidden="true">⊨</span>
                  {tr("Rules checked by Semantica", "Règles vérifiées par Semantica")}
                </div>
              )}
              <div className="listing">
                {options.map(o => {
                  const count = verifiedRules(o.b.id);
                  const description = tr(
                    `${count} ${count === 1 ? "rule" : "rules"} checked by Semantica in this block. This check does not cover the guide or custom example.`,
                    `${count} ${count === 1 ? "règle vérifiée" : "règles vérifiées"} par Semantica dans ce bloc. Cette vérification ne couvre ni le guide ni l’exemple.`,
                  );
                  return <button key={o.b.id} aria-pressed={o === selected} onClick={() => navigate(o.b.id)}>
                    <span>
                      {featuredLabs[o.b.id]?.[lang === "fr" ? 1 : 0] ?? o.name}
                      <small>
                        {tables.byBlock.has(o.b.id) || labs[o.b.id] ? tr("Try it · ", "Essayer · ") : ""}
                        {o.g.title} {o.b.id === "pilot-cc" && o.name}
                      </small>
                    </span>
                    {count > 0 && <span className="semanticaCount" title={description} role="img" aria-label={description}>
                      <svg aria-hidden="true" width="15" height="16" viewBox="0 0 15 16" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M2 1v14M2 6h12M2 10h12" />
                      </svg>
                      {count}
                    </span>}
                  </button>;
                })}
              </div>
            </div>
          )}
          <article className={explore ? "" : "panel"}>
            <small>{selected.g.title}</small>
            <h2>
              {featuredLabs[selected.b.id]?.[lang === "fr" ? 1 : 0] ?? selected.name}
            </h2>
            <div className="lawMeta">
              <LawHistory code={selected.g.code} blockId={selected.b.id} />
              <Link
                href={
                  "/report/?jur=federal&block=" +
                  selected.b.id +
                  (rule ? "&rule=" + encodeURIComponent(rule) : "")
                }
              >
                {tr("Report a problem", "Signaler un problème")} ↗
              </Link>
            </div>
            <div className="provisionHeading">
              <h3>{tr("Read the provisions", "Lire les dispositions")}</h3>
              {tables.guides.has(selected.b.id) && <a href="#meaning-guide">
                {tr("Jump to the guide", "Aller au guide")} ↓
              </a>}
            </div>
            <Source code={selected.g.code} />
            {files.includes(selected.b.id) && <RulePanel
              rule={rule || tables.guides.get(selected.b.id)?.[0].rule || ""}
              choose={(v) => navigate(selected.b.id, v)}
              key={selected.b.id}
              id={selected.b.id}
              explore={explore}
            />}
            {tables.guides.has(selected.b.id) && <MeaningLab
              key={JSON.stringify(["guide",selected.b.id,rule,tables.revision])}
              rows={tables.guides.get(selected.b.id)!} revision={tables.revision!} initial={rule}
              choose={v => navigate(selected.b.id, v)}
            />}
            {labs[selected.b.id] && (tables.byBlock.has(selected.b.id) ? (
              <details className="customExample" key={"example-" + selected.b.id}>
                <summary>{tr("Optional worked example", "Exemple détaillé facultatif")}</summary>
                <p>{tr("This illustration is separate from the Lean results above.",
                  "Cette illustration est indépendante des résultats Lean ci-dessus.")}</p>
                <Scenarios id={selected.b.id} />
              </details>
            ) : <>
              {!explore && <h3>{tr("Illustrative example", "Exemple illustratif")}</h3>}
              <Scenarios key={"lab-" + selected.b.id} id={selected.b.id} />
            </>)}
            <Link
              href={
                explore
                  ? "/library?block=" + selected.b.id
                  : "/b/" + selected.b.id
              }
            >
              {explore
                ? tr("Open in Library", "Voir dans la bibliothèque")
                : tr("Review block", "Examiner le bloc")}{" "}
              →
            </Link>
          </article>
        </div>
      ) : (
        <p>{tr("No matches", "Aucun résultat")}</p>
      )}
    </div>
  );
}
