"use client";
import { useWheelHint } from "./WheelHint";
import { proofForLift, reuseLabel, integrationLabel } from "@/lib/lift";
import CoverageStatus from "@/components/CoverageStatus";
import { meaning, partialQueue, meaningTaskHref } from "@/lib/meaning";
import AgentActivity from "./AgentActivity";
import { displayDate } from "@/lib/toronto.mjs";
import { ResearchLibrary } from "./ResearchLibrary";
import ChallengeBanner from "./ChallengeBanner";
import { ProvinceCards } from "./Regions";
import Link from "next/link";
import { useState } from "react";
import { useLanguage } from "./LanguageProvider";
import { rulesBlocker, meaningBlocker, rulesProgress } from "@/lib/federal-gates";
import { layerHistory } from "@/lib/completion";
import { displayStatus, useSiteData } from "@/lib/site-data";
import { blockRulesCount, statusClass } from "@/lib/data";
import { actLabel, blockTitle, jurName } from "@/lib/i18n";

export function useCivic(rulesOnly = false, logicOnly = false) {
  const { lang } = useLanguage(),
    data = useSiteData(),
    live = logicOnly && data.liveLifts && data.liveRules ? { ...data, ...data.liveRules, federalPicture: data.liveLifts } : rulesOnly && data.liveRules ? { ...data, ...data.liveRules } : data;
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
          (b) => displayStatus(b, live.claimsByBlock) === "unclaimed" && !rulesBlocker(b,live.blocks,live.claimsByBlock),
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
  const { live, tr, fmt, built } = useCivic();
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
              "Our next focus is municipal law. Choose a city and help turn local rules on building permits, fire safety and zoning into code that Lean can check.",
              "Notre priorité est le droit municipal. Choisissez une ville et aidez-nous à traduire les règles sur les permis de construire, la sécurité incendie et le zonage en code vérifiable par Lean.",
            )}
          </p>
          <div className="cta-row">
            <a className="btn" href="#project-progress">
              {tr("Choose a city", "Choisir une ville")} ↓
            </a>
            <Link className="btn secondary" href="/library">
              {tr("Open Interactive Library", "Ouvrir la bibliothèque")}　→
            </Link>
          </div>
        </div>
        <FederalWheel />
      </section>
    </>
  );
}

export function ResearchAndCoverage() {
  const { live, groups, tr, fmt } = useCivic();
  const total = live.rulesWritten ?? groups.reduce((n, g) => n + g.rules, 0);
  return (
    <>
      <ResearchLibrary />
      <ChallengeBanner />
      <section className="provinceStrip">
        <div><p className="kicker">{tr("Contribute by province","Contribuer par province")}</p>
        <Link href="/provincial/">{tr("Explore provincial law","Explorer le droit provincial")} →</Link></div>
        <ProvinceCards />
      </section>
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
export function Progress({ layer }: { layer?: "text" | "rules" | "logic" | "meaning" }) {
  const ledger = !!layer;
  const { groups, live, tr, fmt, provinces, built, lang } = useCivic(layer === "rules", layer === "logic");
  const rules = rulesProgress(live);
  const done = groups.reduce((n, g) => n + g.done, 0),
    open = groups.reduce((n, g) => n + g.open, 0),
    total = live.blocks.length;
  const text = layer === "text",
    logic = layer === "logic";
  const proofs = live.meaningCoverage ?? meaning();
  const semantic = layer === "meaning";
  const next = semantic && live.meaningCoverage ? partialQueue(live.blocks, proofs.blocks, live.meaningClaims)[0]?.block : undefined;
  const name = semantic ? tr("Meaning", "Sens") : text
    ? tr("Federal text", "Texte fédéral")
    : logic
      ? tr("Logic", "Logique")
      : tr("Rule blocks", "Blocs de règles");
  type Block = (typeof live.blocks)[number];
  const history = new Map(
    ledger ? layerHistory(live).map((row) => [row.block.id, row.current]) : [],
  );
  const fullyVerified = (b: Block) => {
    const proof = proofs.blocks[b.id];
    return proof?.encoded > 0 && proof.verified === proof.encoded;
  };
  const status = (b: Block) => {
    if (semantic) {
      if (fullyVerified(b)) return "done";
      if (meaningBlocker(b.status,live.federalPicture.blockStages[b.id],live.meaningClaims?.[b.id],proofs.blocks[b.id]?.verified ?? 0)) return "waiting";
      return live.meaningClaims?.[b.id] ? "claimed" : "unclaimed";
    }
    if (text) return history.get(b.id)?.[0] ? "done" : "waiting";
    if (!logic && rulesBlocker(b,live.blocks,live.claimsByBlock)) return "waiting";
    if (!logic) return displayStatus(b, live.claimsByBlock);
    if (history.get(b.id)?.[2]) return "done";
    if (live.federalPicture.blockLiftClaims?.[b.id]?.state === "claimed") return "claimed";
    return b.status === "done" ? "unclaimed" : "waiting";
  };
  const count = (items: Block[], state: string) =>
    items.filter((b) => status(b) === state).length;
  const completed = ledger ? count(live.blocks, "done") : done;
  const available = ledger ? count(live.blocks, "unclaimed") : open;
  const partial = semantic ? live.blocks.filter((b) =>
    status(b) === "unclaimed" && proofs.blocks[b.id]?.verified
  ).length : 0;
  const waiting = ledger ? count(live.blocks, "waiting") : 0;
  const TaskLink = semantic ? "a" : Link;
  const href = (b: Block) => text ? "/b/"+b.id+"/text/" : semantic ? meaningTaskHref(b.id) :
    "/b/" + b.id + (logic && b.status === "done" ? "/lift" : "");
  const description = (b: Block) => {
    const proof = logic && b.status === "done" && status(b) !== "done" && proofForLift(live, b.id);
    return blockTitle(b.id, b.title, lang) +
    (proof ? " · " + reuseLabel(proof, lang) + " · " + integrationLabel(lang) : "") +
    (semantic && proofs.blocks[b.id] ? " · " + proofs.blocks[b.id].verified + "/" + proofs.blocks[b.id].encoded + tr(" rules verified", " règles vérifiées") : "") +
    " · " +
    (status(b) === "done"
      ? tr("Complete", "Terminé")
      : status(b) === "waiting"
        ? semantic ? tr("Prerequisite required", "Prérequis requis") : tr("Pending", "En attente")
        : status(b) === "unclaimed"
          ? tr("Open", "Libre")
          : tr("Active", "En cours"));
  };
  const lift = (live.liveLifts ?? live.federalPicture).layers.lifting;
  const bars: [string, number, number, number, string, number?][] = [
    [
      tr("01 · Federal text", "01 · Texte fédéral"),
      live.counts.sections,
      live.counts.sections,
      0,
      "#layer1",
    ],
    [
      tr("02 · Rules written", "02 · Règles rédigées"),
      rules.done,
      rules.total,
      rules.busy,
      "#federal-map",
    ],
    [
      tr("03 · Logic lifted", "03 · Logique formalisée"),
      lift.blocksLifted,
      live.liveLifts ? rules.done : done,
      Math.max(lift.blocksLiftClaimed ?? 0, live.pendingReview?.logic ?? 0),
      "#layer3",
    ],
    [
      tr("04 · Meaning", "04 · Sens"),
      live.blocks.filter(fullyVerified).length,
      done,
      live.pendingReview?.meaning ?? 0,
      "#layer4",
    ],
    [
      tr("Provinces & territories", "Provinces et territoires"),
      built,
      provinces.length,
      provinces.filter((j) => statusClass(j.status) === "progress").length,
      "/jurisdictions",
      provinces.filter((j) => j.status === "Permission needed").length,
    ],
  ];
  return (
    <section
      className="progress-section"
      id={!ledger ? "project-progress" : undefined}
    >
      {(!ledger || semantic) && <CoverageStatus />}
      {!ledger && (
        <>
          <p className="kicker">{tr("Project progress", "Avancement")}</p>
          <h2>
            {tr("How much of the law is ready?", "Où en est le projet ?")}
          </h2>
          {live.pendingReview && (
            <p>
              {tr("Already in review. Please choose another task.", "En révision. Veuillez choisir une autre tâche.")}
              {" · "}{fmt(live.pendingReview.logic)} {tr("logic blocks", "blocs de logique")}
              {" · "}{fmt(live.pendingReview.meaning)} {tr("meaning blocks", "blocs de sens")}
              {" · "}<a href={`https://github.com/richardsondx/lean-canadian-law/pull/${live.pendingReview.pr}`}>
                {tr("Review pull request", "Consulter la demande de fusion")}
              </a>
              {". "}<Link href="/contribute">{tr("Find available work", "Trouver du travail disponible")}</Link>
            </p>
          )}
        </>
      )}
      <div className="split">
        <div className="panel">
          {ledger ? (
            <>
              <div className="spread">
                {name}
                <b>
                  {completed}/{total} {tr("blocks", "blocs")}
                </b>
              </div>
              {next && (
                <p>{tr("Finish first", "À terminer en premier")} ·{" "}
                  <a href={meaningTaskHref(next.id)}>{blockTitle(next.id, next.title, lang)} →</a>
                </p>
              )}
              <div className="matrix">
                {live.blocks.map((b) => (
                  <TaskLink
                    key={b.id}
                    href={href(b)}
                    className={semantic && status(b) === "unclaimed" && proofs.blocks[b.id]?.verified ? "partial" : status(b)}
                    title={description(b)}
                    aria-label={description(b)}
                  />
                ))}
              </div>
              <p>
                {completed} {tr("done", "terminés")} ·{" "}
                {text ? (
                  <>
                    {waiting} {tr("pending", "en attente")}
                  </>
                ) : (
                  <>
                    {total - completed - available - waiting}{" "}
                    {tr("active", "en cours")} · {available - partial}{" "}
                    {tr("open", "libres")}
                    {(logic || semantic) && (
                      <>
                        {" "}
                        · {waiting}{" "}
                        {tr("locked", "verrouillés")}
                      </>
                    )}
                  </>
                )}
              </p>
              {semantic && (
                <p>
                  <span className="meaningPartial" aria-hidden="true" />
                  {partial} {tr("partial", "partiels")} ·{" "}
                  <a href={proofs.url}>{tr("Proof report", "Rapport de vérification")} ↗</a></p>
              )}
              <Link href="#steps" className="btn">
                {tr("How to contribute", "Comment contribuer")} →
              </Link>
            </>
          ) : (
            bars.map(([name, n, max, busy, url, gated = 0], i) => (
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
                            "A block counts as verified when every rule in it has a proof.",
                            "Un bloc est vérifié lorsque chacune de ses règles a une preuve.",
                          ),
                          tr(
                            "Counts provinces and territories with a published build.",
                            "Compte les provinces et territoires ayant publié leurs données.",
                          ),
                        ][i]
                      }
                    </span>
                  </span>
                  <b>
                    {max
                      ? ((i === 1 || i === 2) && n < max ? Math.min(99, n / max * 100) : n / max * 100).toLocaleString(lang + "-CA", {
                          maximumFractionDigits: i === 3 ? 2 : 0,
                        })
                      : 0}
                    %
                  </b>
                </div>
                <div>
                  <i
                    style={{
                      background: i === 3 ? "#734998" : undefined,
                      width: (n / (max || 1)) * 100 + "%",
                    }}
                  />
                  <i
                    className={
                      url === "/jurisdictions" ? "jur-active" : undefined
                    }
                    style={{ width: (busy / (max || 1)) * 100 + "%" }}
                  />
                  {gated > 0 && (
                    <i
                      className="jur-gated"
                      style={{ width: (gated / max) * 100 + "%" }}
                    />
                  )}
                </div>
                <small>
                  {fmt(n)} / {fmt(max)}
                  {i === 3 && tr(" blocks verified", " blocs vérifiés")}
                  {busy > 0 &&
                    " · " + busy + " " + tr("in progress", "en cours")}
                  {gated > 0 && (
                    <span className="jur-waiting">
                      {" · " +
                        fmt(gated) +
                        " " +
                        tr("awaiting permission", "en attente d’autorisation")}
                    </span>
                  )}
                  {max > n + busy + gated &&
                    " · " +
                      fmt(max - n - busy - gated) +
                      " " +
                      tr("remaining", "à faire")}
                </small>
              </Link>
            ))
          )}
        </div>
        <div className="panel ledger">
          <h3>
            {ledger
              ? name + tr(" by Act", " par loi")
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
                    {count(g.items, "done")}/{g.items.length}
                    {!text && (
                      <>
                        {" "}
                        · {count(g.items, "unclaimed")} {tr("open", "libres")}
                      </>
                    )}
                  </b>
                </summary>
                {g.items.map((b) => (
                  <TaskLink key={b.id} href={href(b)}>
                    {description(b)} →
                  </TaskLink>
                ))}
              </details>
            ))
          ) : (
            <div className="places">
              {provinces.map((j) => (
                <Link key={j.slug} href={"/jurisdictions/" + j.slug}>
                  <i title={j.status} className={statusClass(j.status)} />
                  {jurName(j.slug, j.name, lang)}
                  <small>
                    {j.status === "Done"
                      ? tr("Done", "Terminé")
                      : statusClass(j.status) === "progress"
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
  // The feed omits quiet days. Anchor the week to the snapshot's Toronto date.
  const end = Date.parse(live.activity.generatedOn);
  const days = Array.from({ length: 7 }, (_, i) => {
    const date = new Date(end - (6 - i) * 86400000).toISOString().slice(0, 10);
    return live.activity.days.find(day => day.date === date) ?? { date, commits: 0 };
  });
  const peak = Math.max(1, ...days.map((d) => d.commits));
  return (
    <section className="activity-strip" id="day-by-day">
      <div>
        <p className="kicker">{tr("Federal repository", "Dépôt fédéral")}</p>
        <h2>
          {fmt(days.reduce((sum, d) => sum + d.commits, 0))}{" "}
          {tr("commits", "commits")}{" "}
          <span className="activity-period">{tr("in the last 7 days", "au cours des 7 derniers jours")}</span>
        </h2>
        <Link href="/about#history">
          {tr("See the project timeline", "Historique du projet")} →
        </Link>
      </div>
      <div>
        {days.map((d) => (
          <Link
            className="dayBar"
            href={d.commits ? "/activity/?date=" + d.date : "/activity/"}
            key={d.date}
            title={tr("View updates", "Voir les mises à jour")}
          >
            {d.commits}
            <i style={{ height: Math.max(1, (66 * d.commits) / peak) }} />
            {displayDate(d.date, lang + "-CA", {
              month: "short",
              day: "numeric",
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
    tr("Meaning", "Sens"),
  ];
  const proofs = date ? meaning(date) : live.meaningCoverage ?? meaning();
  const colors = ["#dcd6ca", "#286856", "#39789c", "#734998"];
  const rays = new Map(
    layerHistory(live, date).map(({ block, dates, current }) => [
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
  const wheel = useWheelHint();
  const [activeLayer, setActiveLayer] = useState<number | null>(null);
  const targets = ["#layer1", "#federal-map", "#layer3", "#layer4"];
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
                  .map((label, k) =>
                    k === 3 && proofs.blocks[b.id]
                      ? label +
                        " · " +
                        proofs.blocks[b.id].verified +
                        "/" +
                        proofs.blocks[b.id].encoded
                      : label +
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
                      g.title + " — " + blockTitle(b.id, b.title, lang) + " — " + description
                    }
                    onMouseEnter={() => set(b.id)}
                    onFocus={() => set(b.id)}
                    style={{
                      transform: "rotate(" + (from + (i + 0.5) * step) + "deg)",
                    }}
                  >
                    <title>
                      {`${g.title} — ${blockTitle(b.id, b.title, lang)} — ${description}`}
                    </title>
                    {colors.map((color, k) => {
                      const inner = 57 + k * 29,
                        outer = inner + 27,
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
                                : k === 3 &&
                                    proofs.blocks[b.id]?.verified <
                                      proofs.blocks[b.id]?.encoded
                                  ? "#b498ce"
                                  : color
                          }
                          opacity={activeLayer === null || activeLayer === k ? 1 : 0.18}
                          stroke={activeLayer === null && selected === b.id ? "var(--ink)" : undefined}
                          strokeWidth={0.7}
                        />
                      );
                    })}
                  </a>
                );
              })}
              <text
                {...wheel.label(g.title, g === group)}
                x={Math.sin(a) * (g.code === "L-2" ? 206 : 190)}
                y={-Math.cos(a) * (g.code === "L-2" ? 206 : 190) + 3}
              >
                {g.code}
              </text>
            </g>
          );
        })}
        <circle r="53" fill="none" stroke="#dbd5c9" />
        <text opacity={wheel.overlay ? 0 : 1} y="-1" fontSize={date ? 14 : 17} fontWeight="600">
          {date ? fmt(counts[1]) + "/" + fmt(rows.length) : fmt(total)}
        </text>
        <text opacity={wheel.overlay ? 0 : 1} y="16">
          {date ? tr("RULE BLOCKS", "BLOCS RÈGLES") : tr("RULES", "RÈGLES")}
        </text>
        {wheel.overlay}
      </svg>
      <div className="wheelKey">
        {labels.map((label, i) => (
          <a
            key={label}
            href={(date ? "/" : "") + targets[i]}
            onMouseEnter={() => setActiveLayer(i)}
            onMouseLeave={() => setActiveLayer(null)}
            onFocus={() => setActiveLayer(i)}
            onBlur={() => setActiveLayer(null)}
          >
            <i style={{ background: colors[i] }} />
            {label} <b>{counts[i]}</b>
            {date && additions[i] > 0 && (
              <strong style={{ color: "var(--red)" }}>+{additions[i]}</strong>
            )}
          </a>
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
        {proofs.blocks[item.id] && (
          <small>
            {tr("Meaning", "Sens")} · {proofs.blocks[item.id].verified}/
            {proofs.blocks[item.id].encoded} {tr("rules", "règles")}
          </small>
        )}
        <strong>{blockTitle(item.id, item.title, lang)} →</strong>
      </Link>
    </div>
  );
}
