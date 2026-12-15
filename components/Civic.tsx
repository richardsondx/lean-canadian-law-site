"use client";
import AgentActivity from "./AgentActivity";
import { ResearchLibrary } from "./ResearchLibrary";
import Link from "next/link";
import { useState } from "react";
import { useLanguage } from "./LanguageProvider";
import { layerHistory } from "@/lib/completion";
import { displayStatus, useSiteData } from "@/lib/site-data";
import { blockRulesCount } from "@/lib/data";
import { actLabel, blockTitle, jurName } from "@/lib/i18n";

export function useCivic() {
  const { lang } = useLanguage(),
    live = useSiteData();
  const tr = (en: string, fr: string) => (lang === "fr" ? fr : en);
  const fmt = (n: number) =>
    n.toLocaleString(lang === "fr" ? "fr-CA" : "en-CA");
  const groups = Array.from(new Set(live.blocks.map((b) => b.act)))
    .map((act) => {
      const items = live.blocks.filter((b) => b.act === act);
      return {
        act,
        title: actLabel(act, lang),
        code: act.match(/\(([^()]+)\)$/)?.[1] || act,
        items,
        done: items.filter((b) => b.status === "done").length,
        open: items.filter(
          (b) => displayStatus(b, live.claimsByBlock) === "unclaimed",
        ).length,
        rules: items.reduce(
          (n, b) => n + (live.rulesByBlock[b.id] ?? blockRulesCount(b) ?? 0),
          0,
        ),
      };
    })
    .sort((a, b) => b.items.length - a.items.length);
  const provinces = live.jurisdictions.filter((j) => j.slug !== "federal");
  const built = provinces.filter((j) => j.status === "Done").length;
  return { lang, tr, fmt, live, groups, provinces, built };
}
export function Intro({
  tag,
  title,
  description,
}: {
  tag: string;
  title: string;
  description: string;
}) {
  return (
    <header className="intro">
      <p className="kicker">{tag}</p>
      <h1>{title}</h1>
      <p>{description}</p>
    </header>
  );
}
export function Landing() {
  const { live, groups, tr, fmt, lang, built } = useCivic();
  const total = live.rulesWritten ?? groups.reduce((n, g) => n + g.rules, 0);
  return (
    <>
      <div className="strap">
        <i />
        {fmt(live.counts.sections)}{" "}
        {tr("federal sections", "articles fédéraux")} · {built + 1}{" "}
        {tr("jurisdictions compiled", "territoires de compétence compilés")}
        <Link href="/github">GitHub →</Link>
      </div>
      <section className="opening">
        <div>
          <AgentActivity />
          <h1>
            {tr(
              "We wrote Canadian law as code a computer can check.",
              "Le droit canadien en code vérifiable par ordinateur.",
            )}
          </h1>
          <p>
            {tr(
              "We turn Canadian statutes into rules that Lean can check. Follow a cross-reference, compare English and French texts, or see which parts of a law still need review.",
              "Nous traduisons les lois canadiennes en règles vérifiables par Lean. Suivez un renvoi, comparez les versions anglaise et française ou repérez les dispositions à vérifier.",
            )}
          </p>
          <div className="cta-row">
            <Link className="btn" href="/library">
              {tr("Open Interactive Library", "Ouvrir la bibliothèque")}　→
            </Link>
            <Link className="btn secondary" href="/audit">
              {tr("Open Law Audit", "Audit des lois")}
            </Link>
          </div>
        </div>
        <FederalWheel />
      </section>
      <ResearchLibrary />
      <div className="metrics">
        {[
          [live.counts.sections, tr("Federal sections", "Articles fédéraux")],
          [total, tr("Rules written", "Règles rédigées")],
          [
            live.federalPicture.layers.structural.danglingRefs,
            tr("Broken references", "Renvois rompus"),
          ],
          [
            live.counts.refsChecked,
            tr("References checked", "Renvois vérifiés"),
          ],
        ].map(([n, label]) => (
          <div key={label}>
            <strong>{fmt(+n)}</strong>
            {label}
          </div>
        ))}
      </div>
      <section className="block">
        <p className="kicker">
          {tr("Explore connected law", "Explorer les liens entre les lois")}
        </p>
        <h2>
          {tr(
            "What can a computer check?",
            "Que peut vérifier un ordinateur ?",
          )}
        </h2>
        <div className="panels">
          {[
            [
              "/explore",
              tr("Follow a rule", "Suivre une règle"),
              tr(
                "Trace a provision from the text of an Act to its conditions and exceptions.",
                "Passez du texte aux conditions et aux exceptions.",
              ),
            ],
            [
              "/audit",
              tr("Inspect a broken link", "Examiner un renvoi"),
              tr(
                "See which sections point to a missing target or differ between languages.",
                "Trouvez les renvois sans cible et les écarts entre langues.",
              ),
            ],
            [
              "/statutes",
              tr("Look up a statute", "Chercher une loi"),
              tr(
                "Search by title or chapter and open the official text in either language.",
                "Cherchez un titre ou un chapitre et ouvrez le texte officiel dans les deux langues.",
              ),
            ],
          ].map(([url, title, desc], i) => (
            <Link className="panel" key={url} href={url}>
              <small>0{i + 1}　↗</small>
              <h3>{title}</h3>
              {desc}
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
export function Progress({ ledger = false }: { ledger?: boolean }) {
  const { groups, live, tr, fmt, provinces, built, lang } = useCivic();
  const done = groups.reduce((n, g) => n + g.done, 0),
    open = groups.reduce((n, g) => n + g.open, 0),
    total = live.blocks.length;
  const lift = live.federalPicture.layers.lifting;
  const bars: [string, number, number, number, string][] = [
    [
      tr("01 · Federal text", "01 · Texte fédéral"),
      live.counts.sections,
      live.counts.sections,
      0,
      "/statutes",
    ],
    [
      tr("02 · Rules written", "02 · Règles rédigées"),
      done,
      total,
      total - open - done,
      "#federal-map",
    ],
    [
      tr("03 · Logic lifted", "03 · Logique formalisée"),
      lift.blocksLifted,
      done,
      lift.blocksLiftClaimed ?? 0,
      "#layer3",
    ],
    [
      tr("Provinces & territories", "Provinces et territoires"),
      built,
      provinces.length,
      provinces.filter((j) => j.status === "In progress").length,
      "/jurisdictions",
    ],
  ];
  return (
    <section className="progress-section">
      {!ledger && (
        <>
          <p className="kicker">{tr("Project progress", "Avancement")}</p>
          <h2>
            {tr("How much of the law is ready?", "Où en est le projet ?")}
          </h2>
        </>
      )}
      <div className="split">
        <div className="panel">
          {ledger ? (
            <>
              <div className="spread">
                {tr("Rule blocks", "Blocs de règles")}
                <b>
                  {done}/{total}
                </b>
              </div>
              <div className="matrix">
                {live.blocks.map((b) => (
                  <Link
                    key={b.id}
                    href={"/b/" + b.id}
                    className={displayStatus(b, live.claimsByBlock)}
                    title={blockTitle(b.id, b.title, lang)}
                    aria-label={blockTitle(b.id, b.title, lang)}
                  />
                ))}
              </div>
              <p>
                {done} {tr("done", "terminés")} · {total - done - open}{" "}
                {tr("active", "en cours")} · {open} {tr("open", "libres")}
              </p>
              <Link href="#steps" className="btn">
                {tr("How to contribute", "Comment contribuer")} →
              </Link>
            </>
          ) : (
            bars.map(([name, n, max, busy, url], i) => (
              <Link className="meter" key={name} href={url}>
                <div className="spread">
                  <span className="tip">
                    {name} ⓘ
                    <span role="tooltip">
                      {
                        [
                          tr(
                            "Every federal section has been indexed in English and French.",
                            "Chaque article fédéral est indexé en français et en anglais.",
                          ),
                          tr(
                            "Contributors have written down what each rule says and when it applies.",
                            "Les contributeurs décrivent chaque règle et ses conditions.",
                          ),
                          tr(
                            "These rules are now written as logic that Lean can check.",
                            "Ces règles sont exprimées en logique vérifiable par Lean.",
                          ),
                          tr(
                            "Counts provinces and territories with a published build.",
                            "Compte les provinces et territoires ayant publié leurs données.",
                          ),
                        ][i]
                      }
                    </span>
                  </span>
                  <b>{max ? Math.round((n / max) * 100) : 0}%</b>
                </div>
                <div>
                  <i style={{ width: (n / (max || 1)) * 100 + "%" }} />
                  <i style={{ width: (busy / (max || 1)) * 100 + "%" }} />
                </div>
                <small>
                  {fmt(n)} / {fmt(max)}
                  {busy > 0 &&
                    " · " + busy + " " + tr("in progress", "en cours")}
                  {max > n + busy &&
                    " · " + (max - n - busy) + " " + tr("remaining", "à faire")}
                </small>
              </Link>
            ))
          )}
        </div>
        <div className="panel ledger">
          <h3>
            {ledger
              ? tr("Rule blocks by Act", "Blocs par loi")
              : tr(
                  "Provincial and territorial coverage",
                  "Couverture provinciale et territoriale",
                )}
          </h3>
          {ledger ? (
            groups.map((g) => (
              <details key={g.act}>
                <summary>
                  {g.title}{" "}
                  <b>
                    {g.done}/{g.items.length} · {g.open} {tr("open", "libres")}
                  </b>
                </summary>
                {g.items.map((b) => (
                  <Link key={b.id} href={"/b/" + b.id}>
                    {blockTitle(b.id, b.title, lang)}{" "}
                    {displayStatus(b, live.claimsByBlock) === "unclaimed"
                      ? "→"
                      : "·"}
                  </Link>
                ))}
              </details>
            ))
          ) : (
            <div className="places">
              {provinces.map((j) => (
                <Link key={j.slug} href={"/jurisdictions/" + j.slug}>
                  <i
                    title={j.status}
                    className={
                      j.status === "Done"
                        ? "built"
                        : j.status === "In progress"
                          ? "busy"
                          : ""
                    }
                  />
                  {jurName(j.slug, j.name, lang)}
                  <small>
                    {j.status === "Done"
                      ? tr("Done", "Terminé")
                      : j.status === "In progress"
                        ? tr("Active", "En cours")
                        : j.status === "Permission needed"
                          ? tr("Permission needed", "Autorisation requise")
                          : tr("Not started", "À faire")}
                  </small>
                </Link>
              ))}
            </div>
          )}
          {!ledger && (
            <Link href="/contribute" className="btn">
              {tr("Open Contribute Hub", "Contribuer")} →
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}

export function Activity() {
  const { live, tr, fmt, lang } = useCivic();
  const days = live.activity.days.slice(-7),
    peak = Math.max(1, ...days.map((d) => d.commits));
  return (
    <section className="activity-strip" id="day-by-day">
      <div>
        <p className="kicker">{tr("Federal repository", "Dépôt fédéral")}</p>
        <h2>
          {fmt(days.reduce((sum, d) => sum + d.commits, 0))}{" "}
          {tr("commits", "commits")}
        </h2>
        <Link href="/about#history">
          {tr("See the project timeline", "Historique du projet")} →
        </Link>
      </div>
      <div>
        {days.map((d) => (
          <Link
            className="dayBar"
            href={"/activity/?date=" + d.date}
            key={d.date}
            title={tr("View updates", "Voir les mises à jour")}
          >
            {d.commits}
            <i style={{ height: Math.max(1, (66 * d.commits) / peak) }} />
            {new Date(d.date + "T12:00:00Z").toLocaleDateString(lang + "-CA", {
              month: "short",
              day: "numeric",
              timeZone: "UTC",
            })}
          </Link>
        ))}
      </div>
    </section>
  );
}

export function FederalWheel({ date }: { date?: string }) {
  const { live, groups, tr, lang, fmt } = useCivic();
  const labels = [
    tr("Text", "Texte"),
    tr("Rules", "Règles"),
    tr("Logic", "Logique"),
  ];
  const colors = ["#dcd6ca", "#286856", "#39789c"];
  const rays = new Map(
    layerHistory(live).map(({ block, dates, current }) => [
      block.id,
      dates.map((day, i) =>
        date
          ? day === date
            ? "new"
            : day && day < date
              ? "prior"
              : "missing"
          : current[i]
            ? "prior"
            : "missing",
      ),
    ]),
  );
  const rows = Array.from(rays.values());
  const counts = labels.map(
    (_, i) => rows.filter((row) => row[i] !== "missing").length,
  );
  const additions = labels.map(
    (_, i) => rows.filter((row) => row[i] === "new").length,
  );
  const highlight = date
    ? new Set(
        [...rays].filter(([, row]) => row.includes("new")).map(([id]) => id),
      )
    : undefined;
  const [selected, set] = useState("");
  const group =
    groups.find((g) => g.items.some((b) => b.id === selected)) ??
    groups.find((g) =>
      highlight ? g.items.some((b) => highlight.has(b.id)) : g.code === "I-3.3",
    ) ??
    groups[0];
  const item =
    group.items.find((b) => b.id === selected) ??
    group.items.find((b) =>
      highlight ? highlight.has(b.id) : b.id === "ita-anti-avoidance",
    ) ??
    group.items[0];
  const total = live.rulesWritten ?? groups.reduce((n, g) => n + g.rules, 0);
  const step = 360 / (live.blocks.length + groups.length * 1.6);
  let start = 0;
  return (
    <div className="wheel">
      <div className="spread">
        {tr("Federal law · Select a ray", "Lois fédérales · Choisir un rayon")}
        <span>
          {live.blocks.length} {tr("blocks", "blocs")}
        </span>
      </div>
      <svg
        viewBox="-215 -211 430 422"
        aria-label={tr("Federal blocks by Act", "Blocs fédéraux par loi")}
      >
        {groups.map((g) => {
          const from = start;
          start += (g.items.length + 1.6) * step;
          const a = ((from + (g.items.length * step) / 2) * Math.PI) / 180;
          return (
            <g key={g.act}>
              {g.items.map((b, i) => {
                const states = rays.get(b.id)!;
                const description = labels
                  .map(
                    (label, k) =>
                      label +
                      " · " +
                      (states[k] === "new"
                        ? tr("Added", "Ajouté")
                        : states[k] === "prior"
                          ? tr("Available", "Disponible")
                          : tr("Pending", "À venir")),
                  )
                  .join(", ");
                return (
                  <a
                    key={b.id}
                    href={"/b/" + b.id}
                    aria-label={
                      blockTitle(b.id, b.title, lang) + " — " + description
                    }
                    onMouseEnter={() => set(b.id)}
                    onFocus={() => set(b.id)}
                    style={{
                      transform: "rotate(" + (from + (i + 0.5) * step) + "deg)",
                    }}
                  >
                    <title>
                      {`${blockTitle(b.id, b.title, lang)} — ${description}`}
                    </title>
                    {colors.map((color, k) => {
                      const inner = 57 + k * 39,
                        outer = inner + 37,
                        w = Math.tan((step * 0.45 * Math.PI) / 180);
                      return (
                        <path
                          key={k}
                          d={`M${-inner * w} -${inner} L${-outer * w} -${outer} H${outer * w} L${inner * w} -${inner}Z`}
                          fill={
                            states[k] === "new"
                              ? "#cc491e"
                              : states[k] === "missing"
                                ? "#f0ede7"
                                : color
                          }
                          stroke={selected === b.id ? "var(--ink)" : undefined}
                          strokeWidth={selected === b.id ? 0.7 : undefined}
                        />
                      );
                    })}
                  </a>
                );
              })}
              <text
                x={Math.sin(a) * 192}
                y={-Math.cos(a) * 192 + 3}
                fill={g === group ? "#b83716" : "#625d54"}
              >
                {g.code}
              </text>
            </g>
          );
        })}
        <circle r="53" fill="none" stroke="#dbd5c9" />
        <text y="-1" fontSize={date ? 14 : 17} fontWeight="600">
          {date ? fmt(counts[1]) + "/" + fmt(rows.length) : fmt(total)}
        </text>
        <text y="16">
          {date ? tr("RULE BLOCKS", "BLOCS RÈGLES") : tr("RULES", "RÈGLES")}
        </text>
      </svg>
      <div className="wheelKey">
        {labels.map((label, i) => (
          <span key={label}>
            <i style={{ background: colors[i] }} />
            {label} <b>{counts[i]}</b>
            {date && additions[i] > 0 && (
              <strong style={{ color: "var(--red)" }}>+{additions[i]}</strong>
            )}
          </span>
        ))}
      </div>
      {date && (
        <div className="dayLegend">
          {tr(
            "Orange marks additions on this date. Counts include them.",
            "Les ajouts du jour sont en orange et inclus dans les totaux.",
          )}
        </div>
      )}
      <Link className="caption" href={"/b/" + item.id}>
        <small>
          {group.code} ·{" "}
          {labels
            .map(
              (label, i) =>
                label +
                " " +
                group.items.filter((b) => rays.get(b.id)?.[i] !== "missing")
                  .length +
                "/" +
                group.items.length,
            )
            .join(" · ")}
        </small>
        <strong>{blockTitle(item.id, item.title, lang)} →</strong>
      </Link>
    </div>
  );
}
