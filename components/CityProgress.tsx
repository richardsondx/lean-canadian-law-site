import { useState } from "react";
import Link from "next/link";
import { blocks, levels, taskLink } from "@/lib/regional-tasks";
import { cityPath } from "@/lib/city";
import { useCivic } from "./Civic";

const points = [
  ["toronto", "Toronto", 525, 245, 480, 298],
  ["vancouver", "Vancouver", 80, 127, 83, 193],
  ["ottawa", "Ottawa", 556, 207, 478, 172],
  ["montreal", "Montréal", 577, 199, 614, 146],
  ["calgary", "Calgary", 171, 132, 225, 174],
  ["edmonton", "Edmonton", 187, 97, 239, 54],
] as const;

export default function CityProgress() {
  const { live, lang, tr } = useCivic();
  const [chosen, choose] = useState<string | null>(null);
  const cities = points.map(([slug, name, x, y, lx, ly]) => {
    const tasks = blocks(lang === "fr", "municipal", slug);
    const gates = tasks.map((t) => live.regionalGates?.[t.id]);
    const known = gates.every(Boolean);
    const count = gates.filter(
      (g) => g?.accepted.length === levels.length,
    ).length;
    const next =
      tasks.find((t) => {
        const gate = live.regionalGates?.[t.id];
        return gate?.next && !gate.work && !gate.blockers.length;
      }) ??
      tasks.find((t) => live.regionalGates?.[t.id]?.work) ??
      tasks.find(
        (t) => live.regionalGates?.[t.id]?.accepted.length !== levels.length,
      );
    const gate = next && live.regionalGates?.[next.id];
    const layer = gate?.work?.layer ?? (gate?.blockers.length ? null : gate?.next);
    const index = layer ? levels.indexOf(layer) : -1;
    const state = !live.regionalGates
      ? tr("Loading", "Chargement")
      : !next
        ? tr("Complete", "Terminé")
        : !gate
          ? tr("Unavailable", "Indisponible")
        : gate?.work
          ? tr("Active", "En cours")
          : layer
            ? tr("Open", "Libre")
            : gate?.blockers.includes("missing-review")
              ? tr("Review needed", "Révision requise")
              : tr("Waiting", "En attente");
    return {
      slug,
      name,
      x,
      y,
      lx,
      ly,
      next,
      index,
      state,
      known,
      count,
      total: tasks.length,
      gate,
    };
  });
  const city = cities.find((c) => c.slug === chosen)
    ?? cities.find((c) => c.index >= 0 && !c.gate?.work)
    ?? cities.find((c) => c.gate?.work)
    ?? cities[0];
  const labels = [
    tr("Text", "Texte"),
    tr("Rules", "Règles"),
    tr("Logic", "Logique"),
    tr("Meaning", "Sens"),
  ];
  return (
    <section id="project-progress" className="municipalMap" aria-labelledby="municipal-title">
      <p className="kicker">
        {tr("Municipal law", "Droit municipal")}
      </p>
      <h2 id="municipal-title">
        {tr("Building rules by city", "Règlements de construction par ville")}
      </h2>
      <div className="mapBody panel">
        <div className="mapPaper">
          <svg viewBox="0 0 680 330" aria-hidden="true">
            <image href="/city-map.svg" width="680" height="330" />
            {cities.map((c) => (
              <g
                key={c.slug}
                onClick={() => choose(c.slug)}
                className={city.slug === c.slug ? "selected" : ""}
              >
                <path
                  d={`M${c.x} ${c.y} L${c.lx} ${c.ly}`}
                  stroke="currentColor"
                  fill="none"
                />
                <circle
                  cx={c.x}
                  cy={c.y}
                  r="8"
                  stroke="white"
                  strokeWidth="3"
                  fill="currentColor"
                />
                <rect
                  x={c.lx - 57}
                  y={c.ly - 17}
                  width="114"
                  height="34"
                  rx="5"
                />
                <text x={c.lx} y={c.ly + 6} textAnchor="middle">
                  {c.name}
                </text>
              </g>
            ))}
          </svg>
        </div>
        <div className="mapList">
          <div>
            <strong>{tr("City", "Ville")}</strong>
            <span>{tr("Tasks done", "Terminées")}</span>
            <span>{tr("Status", "État")}</span>
          </div>
          {cities.map((c) => (
            <button
              key={c.slug}
              aria-pressed={city.slug === c.slug}
              onClick={() => choose(c.slug)}
            >
              <strong>{c.name}</strong>
              <span>{c.known ? c.count + " / " + c.total : "—"}</span>
              <span className={c.index >= 0 ? "available" : ""}>{c.state}</span>
            </button>
          ))}
        </div>
        <div className="mapTarget" aria-live="polite">
          <div>
            <p className="kicker">
              {city.name} ·{" "}
              {city.index >= 0 && !city.gate?.work
                ? tr("Open task", "Tâche libre")
                : city.state}
            </p>
            <h3>
              {city.next?.title ??
                tr(
                  "All tracked tasks complete",
                  "Toutes les tâches suivies sont terminées",
                )}
            </h3>
            {city.gate && city.index < 0 && (
              <span>
                {city.gate.blockers.includes("missing-review")
                  ? tr(
                      "A prerequisite review still needs to be registered.",
                      "Une révision préalable doit encore être inscrite.",
                    )
                  : city.gate.blockers.some((b) => b.startsWith("nbc-"))
                    ? tr(
                        "Waiting for both national reviews.",
                        "En attente des deux révisions nationales.",
                      )
                    : tr(
                        "Earlier reviews are still pending.",
                        "Des révisions préalables restent à terminer.",
                      )}
              </span>
            )}
          </div>
          <Link
            className="btn"
            href={
              city.next && city.index >= 0
                ? taskLink(city.next, city.index, "city")
                : cityPath(city.slug)
            }
          >
            {city.index >= 0
              ? tr("View task", "Voir la tâche") + " · " + labels[city.index]
              : tr("View city", "Voir la ville")}{" "}
            →
          </Link>
        </div>
      </div>
    </section>
  );
}
