"use client";
import { regional } from "@/lib/regional";
import Link from "next/link";
import { useState } from "react";
import { useCivic } from "./Civic";
import { jurName } from "@/lib/i18n";
import { flagSrc } from "@/lib/data";
import snapshot from "@/data/building-activity.json";
import { displayDate } from "@/lib/toronto.mjs";
import { cities } from "@/lib/building.mjs";

const codes: Record<string, string> = {
  ontario: "ON",
  alberta: "AB",
  "british-columbia": "BC",
  quebec: "QC",
  manitoba: "MB",
  saskatchewan: "SK",
  "nova-scotia": "NS",
  "new-brunswick": "NB",
  "newfoundland-and-labrador": "NL",
  "prince-edward-island": "PE",
};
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

type Ray = { key: string; label: string; on: boolean[] };
export function Wheel({
  rays,
  labels,
  count,
  unit,
  selected,
  choose,
}: {
  rays: Ray[];
  labels: string[];
  count: number;
  unit: string;
  selected: string;
  choose: (key: string) => void;
}) {
  const colors = ["#b6aa94", "#256a57", "#347da0", "#79489a"];
  const step = 360 / rays.length;
  const point = (r: number, a: number) => [
    220 + r * Math.sin((a * Math.PI) / 180),
    220 - r * Math.cos((a * Math.PI) / 180),
  ];
  return (
    <div className="regionWheel">
      <svg viewBox="0 0 440 440" aria-label={unit}>
        {rays.map(({ key, label, on }, i) => {
          const angle = step * i,
            [x, y] = point(198, angle);
          return (
            <g
              key={key}
              role="button"
              tabIndex={0}
              aria-label={label}
              aria-pressed={selected === key}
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
                  a = angle - step / 2 + 1,
                  b = angle + step / 2 - 1;
                return (
                  <path
                    key={j}
                    fill={active ? colors[j] : "#e9e5dc"}
                    d={`M${point(r, a)} L${point(R, a)} A${R},${R} 0 0 1 ${point(R, b)} L${point(r, b)} A${r},${r} 0 0 0 ${point(r, a)} Z`}
                  />
                );
              })}
              <text x={x} y={y + 4} textAnchor="middle" fontSize="12">
                {key}
              </text>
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
    </div>
  );
}

export function Provinces({ library = false }) {
  const { tr, live, lang } = useCivic();
  const [slug, set] = useState("ontario");
  const list = live.jurisdictions.filter((j) => codes[j.slug]);
  const j = list.find((j) => j.slug === slug)!;
  const rays = list.map((p) => ({
    key: codes[p.slug],
    label: jurName(p.slug, p.name, lang),
    on: [
      snapshot.rows.some((r) => r.scope === p.slug && r.days),
      !!p.counts?.sections,
      snapshot.rows.some((r) => r.scope === p.slug && r.days?.some(Boolean)),
    ],
  }));
  return (
    <div className="wrap">
      {library && <LibraryNav scope="provincial" />}
      <section className="regionHero">
        <div>
          <p className="kicker">
            {library
              ? tr("Law Library", "Bibliothèque")
              : tr("Contribute", "Contribuer")}
          </p>
          <h1>{tr("Provincial law", "Droit provincial")}</h1>
          <p>
            {tr(
              "Select a province to explore its statutes, see what has been compiled and find work for your agent.",
              "Choisissez une province pour explorer ses lois, voir les textes compilés et trouver une tâche.",
            )}
          </p>
          <select
            aria-label={tr("Province", "Province")}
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
              {j.counts?.sections
                ? j.counts.sections.toLocaleString(lang + "-CA") +
                  " " +
                  tr("sections", "articles")
                : j.status === "Permission needed"
                  ? tr("Permission needed", "Autorisation requise")
                  : tr("No compiled count", "Total indisponible")}
            </b>
            <Link href={"/jurisdictions/" + slug + "/"}>
              {jurName(slug, j.name, lang)} ·{" "}
              {tr("Contribution page", "Contribuer")} →
            </Link>
            {library &&
              (regional.some(([key]) => key === slug) ? (
                <Link href={"/statutes/?jur=" + slug}>
                  {tr("Search the statute catalogue", "Rechercher une loi")} →
                </Link>
              ) : (
                <span>
                  {tr("No titles indexed yet.", "Aucun titre indexé.")}
                </span>
              ))}
          </div>
        </div>
        <Wheel
          rays={rays}
          labels={[
            tr("Repository", "Dépôt"),
            tr("Compiled text", "Texte compilé"),
            tr("Active this week", "Actif sur 7 jours"),
          ]}
          count={list.length}
          unit="PROVINCES"
          selected={codes[slug]}
          choose={(k) => set(list.find((p) => codes[p.slug] === k)!.slug)}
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
export function ProvinceWork({ slug }: { slug: string }) {
  if (!codes[slug]) return null;
  return (
    <>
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
