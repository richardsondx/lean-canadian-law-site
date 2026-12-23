"use client";
import { Showcase } from "@/app/side-by-side/Comparison";
import progress from "@/data/progress.json";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useCivic } from "@/components/Civic";
import catalog from "@/data/acts.json";
import edges from "@/data/connections.json";
import { blockTitle } from "@/lib/i18n";
import { coverageContent, provisionUrl, storyRegistry } from "@/lib/coverage-content";
import registry from "@/data/stories.json";

const network: Record<string, Record<string, number>> = edges;
const laws = catalog.map((a) => ({
  ...a,
  incoming: catalog.filter((x) => network[x.code]?.[a.code]).map((x) => x.code),
  outgoing: Object.keys(network[a.code] || {}),
}));
const storyKeys = registry.map((s) => s.key);
const storiesByBlock = new Map(
  storyRegistry.filter(({ block }) => block).map(({ block, key }) => [block, key]),
);
const blockStoryKeys = new Set(storiesByBlock.values());
const evidence =
  "https://github.com/richardsondx/lean-canadian-law/blob/main/results/";
export default function Explore() {
  const { live, tr: t, lang, fmt, groups } = useCivic();
  const [code, pick] = useState("C-46"),
    [direction, change] = useState<"incoming" | "outgoing">("incoming"),
    [q, search] = useState(""),
    [hover, point] = useState(""),
    [story, show] = useState(storyKeys[0]);
  useEffect(() => {
    const p = new URLSearchParams(location.search);
    const requested = p.get("act");
    if (laws.some((x) => x.code === requested)) pick(requested!);
    const key = p.get("story");
    if (key && storyRegistry.some((entry) => entry.key === key)) {
      show(key);
      document.getElementById("stories")?.scrollIntoView();
    }
    if (p.get("view") === "outgoing") change("outgoing");
  }, []);
  const law = laws.find((x) => x.code === code) ?? laws[0],
    incoming = direction === "incoming";
  const linked = law[direction],
    ranked = [...laws].sort(
      (a, b) => b[direction].length - a[direction].length,
    );
  const highlight = laws.find((x) => x.code === hover);
  function focus(c: string, d = direction) {
    pick(c);
    change(d);
    search("");
    point("");
    history.replaceState(
      null,
      "",
      "?act=" + encodeURIComponent(c) + "&view=" + d,
    );
  }
  const title = incoming
    ? t(
        linked.length + " other Acts cite the " + law.en,
        linked.length + " autres lois citent ce texte · " + law.fr,
      )
    : t(
        "The " + law.en + " cites " + linked.length + " other Acts",
        law.fr + " · " + linked.length + " autres lois citées",
      );
  const scope = t(
    "Resolved named citations in the English text of " +
      laws.length +
      " federal Acts in the catalogue. Each pair counts once.",
    "Renvois nominatifs résolus dans les textes anglais de " +
      laws.length +
      " lois fédérales. Chaque paire compte une fois.",
  );
  const counts = progress.counts;
  const stories = [
    {
      tab: t("Citizens", "Citoyens"),
      headline: t("Which Acts cite the Criminal Code?", "Quelles lois citent le Code criminel ?"),
      text: t(
        "Follow the links to see how other federal Acts refer to the Criminal Code. Each Act counts once in each direction.",
        "Explorez les renvois entre les autres lois fédérales et le Code criminel. Chaque loi compte une fois par direction.",
      ),
      rows: (["incoming", "outgoing"] as const).map((key, i) => [
        i === 0 ? t("Acts citing the Code", "Lois citant le Code") : t("Acts cited by the Code", "Lois citées par le Code"),
        laws.find(a => a.code === "C-46")?.[key].length ?? 0,
      ] as const),
      link: "/explore/?act=C-46",
      file: "f1-plaintext-refs.csv",
      unit: t("Criminal Code · federal Acts", "Code criminel · lois fédérales"),
    },
    {
      tab: t("Business", "Entreprises"),
      headline: t(
        "The same $1,000 order, an $80 difference",
        "Même commande de 1 000 $, écart de 80 $",
      ),
      text: t(
        "An Alberta seller delivers ordinary taxable goods to the buyer. Shipping to Ontario changes the invoice from 5% GST to 13% HST. Special supply rules can change the result.",
        "Un vendeur albertain livre un bien taxable ordinaire. Une livraison en Ontario remplace la TPS de 5 % par la TVH de 13 %. Des règles particulières peuvent s’appliquer.",
      ),
      rows: [
        ["Ontario", 130],
        ["Alberta", 50],
      ] as const,
      unit: t(
        "GST/HST in CAD · Excise Tax Act § 165",
        "TPS/TVH en dollars · Loi sur la taxe d’accise art. 165",
      ),
      link: "/library/?block=eta-charging-place-of-supply",
      file: "https://www.canada.ca/en/revenue-agency/services/tax/businesses/topics/gst-hst-businesses/charge-collect-place-supply.html",
    },
    {
      tab: t("Jobs", "Emploi"),
      headline: t(
        "A tenth of a point can change the EI threshold by 35 hours",
        "Un dixième de point peut changer le seuil de 35 heures",
      ),
      text: t(
        "At 610 insurable hours, a worker falls short at 8% regional unemployment but clears the hours test at 8.1%. Other eligibility tests still apply.",
        "Avec 610 heures assurables, on échoue au critère à 8 % de chômage régional et on le remplit à 8,1 %. Les autres critères demeurent.",
      ),
      rows: [
        ["8.0 %", 630],
        ["8.1 %", 595],
      ] as const,
      unit: t(
        "Insurable hours required · Employment Insurance Act § 7(2)",
        "Heures requises · Loi sur l’assurance-emploi art. 7(2)",
      ),
      link: "/library/?block=ei-regular-benefits",
      file: "https://laws-lois.justice.gc.ca/eng/acts/E-5.6/section-7.html",
    },
    {
      tab: t("Rule counts", "Règles"),
      headline: t(
        "How many rules are hidden in the tax code?",
        "Quelles lois regroupent le plus de règles ?",
      ),
      text: t(
        "A single section can contain several rules. These are rules encoded by the project, so the ranking reflects the work completed, not how burdensome an Act is.",
        "Un article peut contenir plusieurs règles. Le classement reflète le travail réalisé, sans mesurer le fardeau des lois.",
      ),
      rows: [...groups]
        .sort((a, b) => b.rules - a.rules)
        .slice(0, 5)
        .map((g) => [g.title, g.rules] as const),
      link: "/library/?block=eta-charging-place-of-supply",
      file: "",
      unit: t("Rules written by Act", "Règles par loi"),
    },
    {
      tab: t("Lawmakers", "Législateurs"),
      headline: t(
        "More links leave their document than stay inside it",
        "Plus de renvois externes que de renvois internes",
      ),
      text: t(
        "When a provision changes, readers may encounter its effects through other documents. These counts track references, including repeated ones. They do not count drafting errors.",
        "Une modification peut toucher les lecteurs d’autres textes. Ces nombres incluent les renvois répétés et ne mesurent pas les erreurs.",
      ),
      rows: [
        [t("External", "Externes"), counts.externalRefs],
        [t("Internal", "Internes"), counts.internalRefs],
        [t("Definitions", "Définitions"), counts.defRefs],
      ] as const,
      link: "/audit/",
      file: "counts.json",
      unit: t("Federal references checked", "Renvois fédéraux vérifiés"),
    },
    {
      tab: t("Provinces", "Provinces"),
      headline: t(
        "Ontario checked more references than the federal project",
        "Plus de renvois vérifiés en Ontario qu’au fédéral",
      ),
      rows: progress.jurisdictions
        .filter((j) => ["ontario", "federal"].includes(j.slug))
        .map(
          (j) =>
            [
              j.slug === "ontario" ? "Ontario" : t("Federal", "Fédéral"),
              j.counts!.refsChecked!,
            ] as const,
        ),
      text: t(
        "Ontario’s collection contains roughly half as many sections as the federal collection. The projects count references from different source formats, so these totals measure work done. They cannot tell us which laws are harder to read.",
        "Le corpus ontarien contient environ la moitié du nombre d’articles du corpus fédéral. Les formats des sources diffèrent. Ces chiffres mesurent le travail effectué, sans mesurer la difficulté de lecture.",
      ),
      unit: t(
        "References checked by each project",
        "Renvois vérifiés par projet",
      ),
      file: "",
      link: "/audit/?region=ontario",
    },
  ];
  function chooseStory(key: string) {
    show(key);
    history.replaceState(null, "", "?story=" + encodeURIComponent(key) + "#stories");
  }
  const study = coverageContent[story];
  const storyIndex = storyKeys.indexOf(story);
  const current = stories[Math.max(storyIndex, 0)],
    max = Math.max(1, ...current.rows.map((r) => r[1]));
  const matches = laws.filter((a) =>
    [a.en, a.fr, a.code].join(" ").toLowerCase().includes(q.toLowerCase()),
  );
  const ordered = [...laws].sort(
    (a, b) => Number(linked.includes(b.code)) - Number(linked.includes(a.code)),
  );
  return (
    <div className="wrap discoveries">
      <header className="intro">
        <p className="kicker">
          {t("Explore · Federal law", "Explorer · Droit fédéral")}
        </p>
        <h1>
          {t(
            "Which laws hold Canada together?",
            "Quelles lois relient le Canada ?",
          )}
        </h1>
        <p>
          {t(
            "Follow a citation from one Act to the next. Start with the Criminal Code or search for a law that affects you.",
            "Suivez les renvois entre les lois. Commencez par le Code criminel ou cherchez une loi qui vous concerne.",
          )}
        </p>
      </header>
      <Showcase />
      <div className="toolrow">
        <input
          type="search"
          value={q}
          placeholder={t(
            "Find an Act by name or chapter…",
            "Titre ou chapitre…",
          )}
          onChange={(e) => search(e.target.value)}
        />
        <div className="choices">
          <button
            aria-pressed={incoming}
            onClick={() => focus(code, "incoming")}
          >
            {t("Who cites it?", "Qui la cite ?")}
          </button>
          <button
            aria-pressed={!incoming}
            onClick={() => focus(code, "outgoing")}
          >
            {t("What does it cite?", "Que cite-t-elle ?")}
          </button>
          <button
            onClick={() => focus(ranked[Math.floor(Math.random() * 50)].code)}
          >
            {t("Surprise me", "Au hasard")} ↗
          </button>
        </div>
      </div>
      {q && (
        <div className="listing matches">
          {matches.length
            ? matches.map((a) => (
                <button key={a.code} onClick={() => focus(a.code)}>
                  {a[lang]} · {a.code}
                </button>
              ))
            : t("No matches", "Aucun résultat")}
        </div>
      )}
      <section className="printcard">
        <div className="imprint">
          <img src="/maple-leaf.svg" alt="" width="20" /> Lean Canadian Law{" "}
          <span>01 / {law.code}</span>
        </div>
        <h2>{title}</h2>
        <div className="mosaic" onMouseLeave={() => point("")}>
          {ordered.map((a) => (
            <button
              key={a.code}
              aria-label={a[lang]}
              title={a[lang]}
              tabIndex={-1}
              className={
                a.code === law.code
                  ? "origin"
                  : linked.includes(a.code)
                    ? "linked"
                    : ""
              }
              onMouseEnter={() => point(a.code)}
              onClick={() => focus(a.code)}
            />
          ))}
        </div>
        <div className="keyline">
          <span>
            ■ {linked.length} {t("linked", "liées")}
          </span>
          　<span>■ {law.code}</span>　
          {highlight
            ? highlight[lang]
            : t(
                "Each square is one Act. Select one to follow it.",
                "Un carré par loi. Sélectionnez une loi.",
              )}
        </div>
        <p>{scope}</p>
        <a href={evidence + "f1-plaintext-refs.csv"}>
          Lean Canadian Law · f1-plaintext-refs.csv ↗
        </a>
      </section>
      <Share
        path={"?act=" + encodeURIComponent(law.code) + "&view=" + direction}
        title={title}
        caption={scope}
        bars={[[law.code, linked.length]]}
        total={laws.length}
        file="f1-plaintext-refs.csv"
      />
      <div className="split">
        <div>
          <h2>{t("Follow a connection", "Suivre un lien")}</h2>
          <p>
            {t(
              "Select a title to centre the chart on that law.",
              "Choisissez le centre du graphique.",
            )}
          </p>
          <div className="listing">
            {linked.length
              ? linked.map((c) => (
                  <button key={c} onClick={() => focus(c)}>
                    {laws.find((x) => x.code === c)?.[lang]}{" "}
                    <small>
                      {incoming ? c + " → " + code : code + " → " + c}
                    </small>
                  </button>
                ))
              : t(
                  "No resolved named links in this direction. Try the other direction.",
                  "Aucun renvoi résolu dans ce sens. Essayez le sens inverse.",
                )}
          </div>
          <a
            className="entry"
            href={
              "https://laws-lois.justice.gc.ca/" +
              t("eng/acts/", "fra/lois/") +
              law.code +
              "/"
            }
          >
            Justice Canada ↗
          </a>
        </div>
        <div>
          <h2>
            {incoming
              ? t("Most cited Acts", "Lois les plus citées")
              : t("Most Acts cited", "Plus de lois citées")}
          </h2>
          {ranked.slice(0, 7).map((a) => (
            <button
              key={a.code}
              className="rankbar"
              onClick={() => focus(a.code)}
            >
              {a[lang]}
              <b>{a[direction].length}</b>
              <i
                style={{
                  width:
                    (100 * a[direction].length) / ranked[0][direction].length +
                    "%",
                }}
              />
            </button>
          ))}
        </div>
      </div>
      <h2 id="stories" style={{ scrollMarginTop: 100 }}>
        {t("What the checks uncovered", "Ce que révèlent les vérifications")}
      </h2>
      <div className="choices">
        {stories.map((s, i) => (
          <button
            key={storyKeys[i]}
            aria-pressed={story === storyKeys[i]}
            onClick={() => chooseStory(storyKeys[i])}
          >
            {s.tab}
          </button>
        ))}
      </div>
      <div className="choices story-picker">
        <label htmlFor="block-story">{t("Stories by rule block", "Récits par bloc de règles")}</label>
        <select
          id="block-story"
          value={blockStoryKeys.has(story) ? story : ""}
          onChange={(event) => chooseStory(event.target.value || storyKeys[0])}
        >
          <option value="">{t("Choose a block", "Choisir un bloc")}</option>
          {groups.map((group) => {
            const items = group.items.filter((block) =>
              storiesByBlock.has(block.id),
            );
            return items.length > 0 && (
              <optgroup label={group.title} key={group.code}>
                {items.map((block) => (
                  <option key={block.id} value={storiesByBlock.get(block.id)}>
                    {blockTitle(block.id, block.title, lang)}
                  </option>
                ))}
              </optgroup>
            );
          })}
        </select>
      </div>
      {study?.story ? (
        <section className="printcard light">
          <small>{t("Fictional case", "Cas fictif")} · § {study.provision}</small>
          <h2>{study.story.title[lang]}</h2>
          <p>{study.story.text[lang]}</p>
          <div className="choices">
            <Link href={"/library/?block=" + story + "&rule=" + encodeURIComponent(study.rule)}>
              {t("Read the rule and try the example", "Lire la règle et essayer l’exemple")} →
            </Link>
            <a href={provisionUrl(study.act, study.provision, lang)}>Justice Canada ↗</a>
          </div>
        </section>
      ) : (
        <>
          <section className="printcard light">
            <div className="imprint">
              <img src="/maple-leaf.svg" width="20" alt="" />
              Lean Canadian Law
              <span>
                0{storyIndex + 2} / {current.tab}
              </span>
            </div>
            <h2>{current.headline}</h2>
            {current.rows.map(([l, v]) => (
              <div key={l} className="rankbar">
                {l}
                <b>{fmt(v)}</b>
                <i style={{ width: (v / max) * 100 + "%" }} />
              </div>
            ))}
            <b>{current.unit}</b>
            <p>{current.text}</p>
            <Link href={current.link}>
              {t("Explore the evidence", "Explorer les données")} →
            </Link>
          </section>
          <Share
            path={"?story=" + story + "#stories"}
            title={current.headline}
            caption={current.unit}
            bars={current.rows}
            file={current.file}
          />
        </>
      )}
    </div>
  );
}
function Share({
  path,
  title,
  caption,
  bars,
  total,
  file,
}: {
  path: string;
  title: string;
  caption: string;
  bars: ReadonlyArray<readonly [string, number]>;
  total?: number;
  file: string;
}) {
  const { tr, fmt } = useCivic();
  const [copied, setCopied] = useState("");
  const url = file.startsWith("https")
    ? file
    : file
      ? evidence + file
      : "https://github.com/richardsondx/lean-canadian-law/tree/site-data";
  function download() {
    const c = document.createElement("canvas");
    c.width = 1200;
    c.height = 630;
    const g = c.getContext("2d")!;
    g.fillStyle = "#142c2a";
    g.fillRect(0, 0, 1200, 630);
    g.fillStyle = "#ff9778";
    g.font = "bold 22px monospace";
    g.fillText("◆  LEAN CANADIAN LAW     /     CANADA", 55, 55);
    g.fillStyle = "#fff9ef";
    g.font = title.length > 95 ? "bold 30px Georgia" : "bold 44px Georgia";
    let line = "",
      y = 119;
    for (const word of title.split(" ")) {
      if (g.measureText(line + word).width > 1070) {
        g.fillText(line, 55, y);
        y += title.length > 95 ? 32 : 50;
        line = "";
      }
      line += word + " ";
    }
    g.fillText(line, 55, y, 1080);
    if (total) {
      for (let i = 0; i < total; i++) {
        g.fillStyle = i < bars[0][1] ? "#89d9b4" : "#42605c";
        g.fillRect(55 + (i % 60) * 18, 217 + Math.floor(i / 60) * 18, 14, 14);
      }
    } else
      bars.forEach(([name, v], i) => {
        let top = 216 + i * 57;
        g.font = "22px Arial";
        g.fillStyle = "white";
        g.fillText(name, 55, top, 920);
        g.fillText(fmt(v), 1040, top);
        g.fillStyle = "#89d9b4";
        g.fillRect(
          55,
          top + 10,
          (1080 * v) / Math.max(1, ...bars.map((b) => b[1])),
          10,
        );
      });
    g.fillStyle = "white";
    g.font = "22px Arial";
    g.fillText(caption, 55, 548, 1090);
    g.font = "18px monospace";
    g.fillText(
      file.startsWith("https")
        ? file
        : "github.com/richardsondx/lean-canadian-law · " +
            (file || "site-data"),
      55,
      590,
      1090,
    );
    const a = document.createElement("a");
    a.download = "lean-canadian-law.png";
    a.href = c.toDataURL();
    a.click();
  }
  return (
    <div className="choices">
      <button onClick={download}>
        {tr("Download chart", "Télécharger le graphique")} ↓
      </button>
      <button
        onClick={async () => {
          const link = location.origin + "/explore/" + path;
          try {
            await navigator.clipboard.writeText(link);
            setCopied(path);
            setTimeout(() => setCopied(""), 1800);
          } catch {
            prompt(tr("Copy link", "Copier le lien"), link);
          }
        }}
      >
        {copied === path
          ? tr("Copied", "Copié")
          : tr("Copy chart link", "Copier le lien du graphique")}
      </button>
      <a href={url}>{tr("Source", "Source")} ↗</a>
      <a
        target="_blank"
        rel="noreferrer"
        href={
          "https://twitter.com/intent/tweet?text=" +
          encodeURIComponent(title + " · " + caption) +
          "&url=" +
          encodeURIComponent("https://law.nshipyard.com/explore/" + path)
        }
      >
        {tr("Share on X", "Partager sur X")} ↗
      </a>
    </div>
  );
}
