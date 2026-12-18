"use client";

import { PracticeLink, layerNames, usePractice } from "./Workshop";
import Link from "next/link";
import { useState } from "react";
import { useCivic } from "./Civic";
import { jurName } from "@/lib/i18n";
import { flagSrc } from "@/lib/data";
import snapshot from "@/data/building-activity.json";
import { displayDate } from "@/lib/toronto.mjs";
import { cities } from "@/lib/building.mjs";

import { assignments, provinceCodes as codes } from "@/lib/province-work";
import { useEffect } from "react";
export function LibraryNav({ scope = "federal" }) {
  const { tr } = useCivic();
  return (
    <nav className="regionNav" aria-label={tr("Law Library", "Bibliothèque")}>
      {["federal", "provincial", "municipal"].map((s, i) => (
        <Link
          key={s}
          aria-current={scope === s ? "page" : undefined}
          href={i ? "/library/" + s + "/" : "/library/"}
        >
          {
            [
              tr("Federal", "Fédéral"),
              tr("Provincial", "Provincial"),
              tr("Municipal", "Municipal"),
            ][i]
          }
        </Link>
      ))}
    </nav>
  );
}
export function ProvinceCards() {
  const { live, lang } = useCivic();
  return (
    <div className="provinceCards">
      {live.jurisdictions
        .filter((j) => codes[j.slug])
        .map((j) => (
          <Link key={j.slug} href={"/jurisdictions/" + j.slug + "/"}>
            <img src={flagSrc(j)} alt="" width="32" />
            {jurName(j.slug, j.name, lang)}
            <span>→</span>
          </Link>
        ))}
    </div>
  );
}
export function RegionActivity({ scope }: { scope: string }) {
  const { lang, tr } = useCivic();
  const rows = snapshot.rows.filter((r) =>
    scope === "provincial" ? codes[r.scope] : r.scope === scope,
  );
  const connected = rows.filter((r) => r.days);
  const days = snapshot.dates.map((_, i) =>
    connected.reduce((a, r) => a + r.days![i], 0),
  );
  const peak = Math.max(1, ...days);
  const date = (s: string) =>
    displayDate(s, lang + "-CA", { month: "short", day: "numeric" });
  return (
    <section className="activity-strip regional">
      <div>
        <p className="kicker">
          {scope === "municipal"
            ? tr("Municipal repositories", "Dépôts municipaux")
            : tr("Provincial repositories", "Dépôts provinciaux")}
        </p>
        <h2>
          {connected.length
            ? days.reduce((a, b) => a + b, 0) + " commits"
            : tr("Awaiting first repository", "En attente du premier dépôt")}
        </h2>
        <details>
          <summary>
            {connected.length} / {rows.length}{" "}
            {tr("repositories tracked", "dépôts suivis")} ·{" "}
            {date(snapshot.dates[0])} – {date(snapshot.dates[6])}
          </summary>
          {rows.map((r) => (
            <div key={r.repo}>
              {r.days ? (
                <a
                  href={
                    "https://github.com/richardsondx/" + r.repo + "/commits/"
                  }
                >
                  {r.repo} ↗ · {r.days.reduce((a, b) => a + b, 0)}
                </a>
              ) : (
                r.repo + " · " + tr("Unavailable", "Indisponible")
              )}
            </div>
          ))}
        </details>
      </div>
      <div>
        {days.map((n, i) => (
          <span className="dayBar" key={i}>
            {connected.length ? n : "—"}
            <i
              style={{
                height: (n * 66) / peak,
                background: n ? undefined : "transparent",
                borderBottom: n ? undefined : "1px solid var(--line)",
              }}
            />
            {date(snapshot.dates[i])}
          </span>
        ))}
      </div>
    </section>
  );
}

type Ray = { key: string; label: string; on: boolean[]; group?: string };
export function Wheel({
  rays,
  keys,
  count,
  unit,
  selected,
  choose,
}: {
  rays: Ray[];
  keys: string[];
  count: number;
  unit: string;
  selected: string;
  choose: (key: string) => void;
}) {
  const { tr } = useCivic();
  const { state } = usePractice();
  const [practice, toggle] = useState(false);
  const labels = layerNames(tr);
  const colors = ["#dcd6ca", "#286856", "#39789c", "#734998"];
  rays = rays.map((ray, i) => {
    const on = practice
      ? labels.map((_, index) => index < (state?.merged[keys[i]]?.length || 0))
      : ray.on;
    return {
      ...ray,
      on,
      label:
        ray.label +
        " · " +
        labels.map((l, n) => l + " " + (on[n] ? "✓" : "—")).join(", "),
    };
  });
  const step = 360 / rays.length;
  const point = (r: number, a: number) => [
    220 + r * Math.sin((a * Math.PI) / 180),
    220 - r * Math.cos((a * Math.PI) / 180),
  ];
  return (
    <div className="regionWheel">
      {state && (
        <nav className="diskMode">
          <button aria-pressed={!practice} onClick={() => toggle(false)}>
            {tr("Recorded coverage", "Couverture enregistrée")}
          </button>
          <button aria-pressed={practice} onClick={() => toggle(true)}>
            {tr("Local practice", "Exercice local")}
          </button>
        </nav>
      )}
      <svg viewBox="0 0 440 440" aria-label={unit}>
        {rays.map(({ key, label, on }, i) => {
          const angle = step * i;
          const group = rays[i].group;
          const start = !group || rays[i - 1]?.group !== group;
          const size = group ? rays.filter((r) => r.group === group).length : 1;
          const [x, y] = point(198, angle + ((size - 1) * step) / 2);
          return (
            <g
              key={key}
              role="button"
              tabIndex={0}
              aria-label={label}
              aria-pressed={selected === (group || key)}
              onClick={() => choose(key)}
              onKeyDown={(e) => {
                if (["Enter", " "].includes(e.key)) {
                  e.preventDefault();
                  choose(key);
                }
              }}
            >
              <title>{label}</title>
              {on.map((active, j) => {
                const r = 66 + (j * 111) / on.length,
                  R = r + 111 / on.length - 2,
                  a = angle - step / 2 + (start ? 1 : 0.18),
                  b =
                    angle +
                    step / 2 -
                    (!group || rays[i + 1]?.group !== group ? 1 : 0.18);
                return (
                  <path
                    key={j}
                    fill={active ? colors[j] : "#e9e5dc"}
                    d={`M${point(r, a)} L${point(R, a)} A${R},${R} 0 0 1 ${point(R, b)} L${point(r, b)} A${r},${r} 0 0 0 ${point(r, a)} Z`}
                  />
                );
              })}
              {start && (
                <text x={x} y={y + 4} textAnchor="middle" fontSize="12">
                  {group || key}
                </text>
              )}
            </g>
          );
        })}
        <circle cx="220" cy="220" r="60" stroke="#ddd5c7" fill="none" />
        <text x="220" y="220" fontSize="28" textAnchor="middle">
          {count}
        </text>
        <text x="220" y="238" fontSize="10" textAnchor="middle">
          {unit}
        </text>
      </svg>
      <div>
        {labels.map((l, i) => (
          <span key={l}>
            <i style={{ background: colors[i] }} />
            {l} {rays.filter((r) => r.on[i]).length}
          </span>
        ))}
      </div>
      <small>
        {practice
          ? tr(
              "Practice merges in this browser only.",
              "Fusions locales de ce navigateur.",
            )
          : tr(
              "Pale rings indicate no recorded evidence for that layer.",
              "Les anneaux pâles indiquent une absence de preuve enregistrée.",
            )}
      </small>
    </div>
  );
}

export function Provinces() {
  const { tr, live, lang } = useCivic();
  const [slug, set] = useState("ontario");
  const list = live.jurisdictions.filter((j) => codes[j.slug]);
  const j = list.find((j) => j.slug === slug)!;
  const all = assignments(lang === "fr"),
    tasks = all.filter((t) => t.slug === slug);
  const rays = all.map((t) => ({
    key: t.id,
    group: codes[t.slug],
    label: codes[t.slug] + " · " + t.title,
    on: [t.recorded, false, false, false],
  }));
  return (
    <div className="wrap">
      <section className="regionHero">
        <div>
          <p className="kicker">
            {tr("Contribute · Ten provinces", "Contribuer · Dix provinces")}
          </p>
          <h1>{tr("Provincial law", "Droit provincial")}</h1>
          <p>
            {tr(
              "Each province has its own set of tasks. Select a province to explore its sources and see which layers need work.",
              "Chaque province a ses propres tâches. Choisissez une province pour consulter ses sources et les niveaux à compléter.",
            )}
          </p>
          <select
            aria-label="Province"
            value={slug}
            onChange={(e) => set(e.target.value)}
          >
            {list.map((p) => (
              <option key={p.slug} value={p.slug}>
                {jurName(p.slug, p.name, lang)}
              </option>
            ))}
          </select>
          <div className="regionChoice" aria-live="polite">
            <b>
              {tasks.length} {tr("tasks", "tâches")} ·{" "}
              {tasks.filter((t) => t.recorded).length}{" "}
              {tr("indexed groups", "groupes indexés")}
            </b>
            <Link href={"/jurisdictions/" + slug + "/"}>
              {jurName(slug, j.name, lang)} ·{" "}
              {tr("Contribution page", "Contribuer")} →
            </Link>
            <Link href="/contribute/?scope=provincial&layer=text#layers">
              {tr("All provincial tasks", "Toutes les tâches provinciales")} →
            </Link>
          </div>
        </div>
        <Wheel
          rays={rays}
          keys={all.map((t) => t.id)}
          count={all.length}
          unit={tr("TASKS", "TÂCHES")}
          selected={codes[slug]}
          choose={(k) => set(all.find((t) => t.id === k)!.slug)}
        />
      </section>
      <RegionActivity scope="provincial" />
      <ProvinceCards />
      <Link className="btn secondary" href="/jurisdictions/">
        {tr("All provinces and territories", "Provinces et territoires")} →
      </Link>
    </div>
  );
}

const notes: Record<string, string[]> = {
  ontario: [
    "Check English and French e-Laws references separately. Correct the generator or OnLaw and rerun the golden cases.",
    "Vérifiez séparément les renvois des deux langues. Corrigez le générateur ou OnLaw et relancez les tests de référence.",
  ],
  alberta: [
    "Check excluded instruments and verify the reference against the source before changing AbLaw or its generator.",
    "Vérifiez les textes exclus et le renvoi avant de modifier AbLaw ou son générateur.",
  ],
  "british-columbia": [
    "Check commencement and excluded amendments in the BC Laws census before reviewing BcLaw.",
    "Vérifiez les entrées en vigueur et les modifications exclues avant de réviser BcLaw.",
  ],
  manitoba: [
    "Match the two language versions by instrument and verify exclusions for notes before changing the generator.",
    "Appariez les deux versions par texte et vérifiez les notes exclues avant de modifier le générateur.",
  ],
  saskatchewan: [
    "Check the catalogue, table extraction and reference parser against the golden examples.",
    "Vérifiez le catalogue, les tableaux et les renvois au moyen des exemples de référence.",
  ],
  "new-brunswick": [
    "Record the instrument, language and section. Check the paired reference and regenerate both versions.",
    "Consignez le texte, la langue et l’article. Vérifiez le renvoi et régénérez les deux versions.",
  ],
  "nova-scotia": [
    "Use the central tracker for public claims. Compare HTML and PDF extraction, then check every shard sequentially.",
    "Utilisez le registre central pour les réservations publiques. Comparez les extractions HTML et PDF et vérifiez chaque fragment en série.",
  ],
};
export function ProvinceWork({ slug }: { slug: string }) {
  const { tr, live, lang } = useCivic();
  const { state } = usePractice();
  const tasks = assignments(lang === "fr").filter((t) => t.slug === slug);
  const [id, select] = useState("");
  useEffect(() => {
    function sync() {
      select(new URLSearchParams(location.search).get("task") || "");
    }
    sync();
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, []);
  const j = live.jurisdictions.find((j) => j.slug === slug)!;
  const name = jurName(j.slug, j.name, lang);
  const task = tasks.find((t) => t.id === id) || tasks[0];
  const levels = layerNames(tr);
  function choose(id: string) {
    const u = new URL(location.href);
    u.searchParams.set("task", id);
    history.pushState(null, "", u);
    select(id);
  }
  return (
    <>
      <section className="regionHero" id="province-tasks">
        <div>
          <Link className="kicker" href="/provincial/">
            ← {tr("Provincial law", "Droit provincial")}
          </Link>
          <h1>
            <img src={flagSrc(j)} width="54" alt="" /> {name}
          </h1>
          <p>
            {j.counts?.sections
              ? j.counts.sections.toLocaleString(lang + "-CA") +
                " " +
                tr("sections indexed", "articles indexés")
              : tr(
                  "No public build confirmed",
                  "Aucune compilation publique confirmée",
                )}{" "}
            · {tasks.length} {tr("tasks", "tâches")}
          </p>
          <select
            aria-label={tr("Select a task", "Choisir une tâche")}
            value={task.id}
            onChange={(e) => choose(e.target.value)}
          >
            {tasks.map((t) => (
              <option key={t.id} value={t.id}>
                {t.code} · {t.title}
              </option>
            ))}
          </select>
          <div aria-live="polite" className="provinceDetail">
            <b>{task.title}</b>
            <p>
              {task.building
                ? tr(
                    "Building code · Draft task",
                    "Code du bâtiment · Tâche provisoire",
                  )
                : task.total
                  ? task.total.toLocaleString(lang + "-CA") +
                    " " +
                    tr("instruments indexed", "textes indexés")
                  : tr(
                      "Permission and source review required",
                      "Autorisation et vérification des sources requises",
                    )}
            </p>
            <p>
              {task.building
                ? tr(
                    "Compare provincial changes with the national model and check the applicable edition.",
                    "Comparez les modifications provinciales au modèle national et vérifiez l’édition.",
                  )
                : notes[slug]?.[+(lang === "fr")] ||
                  tr(
                    "Confirm reuse rights before collecting any source. Only fictional exercises are available.",
                    "Confirmez les droits avant toute collecte. Seuls les exercices fictifs sont disponibles.",
                  )}
            </p>
            <div className="cta-row">
              <PracticeLink task={task.id} />
              <a href="#layers">{tr("See all layers", "Voir les niveaux")} ↓</a>
            </div>
            {task.building ? (
              <Link href={"/municipal/?task=" + task.id + "#" + task.id}>
                {tr("Read task brief", "Consulter la tâche")} →
              </Link>
            ) : task.total ? (
              <a
                href={
                  "https://github.com/richardsondx/" +
                  task.repo +
                  "/blob/main/results/counts.json"
                }
              >
                {tr("Repository counts", "Données du dépôt")} ↗
              </a>
            ) : null}
          </div>
        </div>
        <Wheel
          rays={tasks.map((t) => ({
            key: t.code,
            label: t.title,
            on: [t.recorded, false, false, false],
          }))}
          keys={tasks.map((t) => t.id)}
          count={tasks.length}
          unit={tr("TASKS", "TÂCHES")}
          selected={task.code}
          choose={(code) => choose(tasks.find((t) => t.code === code)!.id)}
        />
      </section>
      <div className="provinceRows">
        {tasks.map((t) => {
          const n = state?.merged[t.id]?.length || 0;
          return (
            <div key={t.id}>
              <button
                aria-pressed={t.id === task.id}
                onClick={() => {
                  choose(t.id);
                  document.getElementById("province-tasks")?.scrollIntoView();
                }}
              >
                {t.code} · {t.title}
              </button>
              <span>
                {t.recorded
                  ? tr("Text indexed", "Texte indexé")
                  : tr("Awaiting evidence", "Preuve en attente")}
              </span>
              <Link href={"/workshop/?task=" + t.id}>
                {tr("Practice", "Exercice")} · {levels[n] || "✓"}{" "}
                {state?.work[t.id] ? "@" + state.work[t.id].name : ""} →
              </Link>
            </div>
          );
        })}
      </div>
      <RegionActivity scope={slug} />
      <CityLinks slug={slug} />
    </>
  );
}
function CityLinks({ slug }: { slug: string }) {
  const { tr } = useCivic();
  const local = Object.keys(cities).filter(
    (k) => cities[k as keyof typeof cities] === slug,
  );
  if (!local.length) return null;
  return (
    <section className="block">
      <p className="kicker">{tr("Building codes", "Codes du bâtiment")}</p>
      <h2>{tr("City projects", "Projets municipaux")}</h2>
      <p>
        {tr(
          "Provincial statutes and building code reviews are tracked separately.",
          "Les lois provinciales et les vérifications du code du bâtiment sont suivies séparément.",
        )}
      </p>
      <div className="regionNav">
        {local.map((k) => (
          <Link key={k} href={"/municipal/?city=" + k + "#tasks"}>
            {cityName(k)} →
          </Link>
        ))}
      </div>
    </section>
  );
}
export function cityName(k: string) {
  return k === "montreal" ? "Montréal" : k[0].toUpperCase() + k.slice(1);
}
