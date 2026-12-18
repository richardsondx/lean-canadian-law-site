"use client";
import { useState, useEffect } from "react";
import { useCivic } from "./Civic";
import { useEvidence } from "./Evidence";
import { blocks, status, taskLink, levels, esa } from "@/lib/regional-tasks";
import { cityPath as locationPath } from "@/lib/city";
import { provinceCodes } from "@/lib/province-work";
export default function RegionWheel({
  scope,
  province,
}: {
  scope: string;
  province?: string;
}) {
  const { tr, lang } = useCivic(),
    { data, error } = useEvidence();
  const rows = blocks(lang === "fr", scope, province);
  const [selected, set] = useState(""),
    [focus, highlight] = useState(-1);
  const [layer, choose] = useState(1);
  useEffect(() => {
    const sync = () => {
      const value =
        document.querySelector(".layerPicker")?.getAttribute("data-layer") ||
        "rules";
      const i = levels.indexOf(value);
      choose(i >= 0 ? i : 1);
    };
    const target = document.querySelector(".layerPicker");
    if (!target) return;
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(target, {
      attributes: true,
      attributeFilter: ["data-layer"],
    });
    return () => observer.disconnect();
  }, []);
  const names = [
    tr("Text", "Texte"),
    tr("Rules", "Règles"),
    tr("Logic", "Logique"),
    tr("Meaning", "Sens"),
  ];
  const colors = ["#dcd6ca", "#286856", "#39789c", "#734998"];
  const municipal = scope === "municipal";
  const from = municipal ? "city" : province ? "province" : "hub";
  const groups = [...new Set(rows.map((t) => (province ? t.code : t.slug)))];
  const counts = levels.map(
    (_, i) => rows.filter((t) => status(t, i, data) === "done").length,
  );
  if (!rows.length)
    return (
      <p>
        {tr(
          "No registered blocks yet. Source permission pending.",
          "Aucun bloc enregistré. Autorisation en attente.",
        )}
      </p>
    );
  const active = rows.find((t) => t.id === selected) || rows[0];
  const ruleCount = rows.some((t) => t.id === esa)
    ? (data?.merged.reduce((sum, m) => sum + m.rules, 0) ?? 0)
    : 0;
  const step = 360 / rows.length;
  const point = (r: number, a: number) =>
    [
      r * Math.sin((a * Math.PI) / 180),
      -r * Math.cos((a * Math.PI) / 180),
    ].join(" ");
  let start = 0;
  return (
    <div className="wheel">
      <div className="spread">
        {tr("Select a ray", "Choisir un rayon")}
        <span>
          {rows.length} {tr("blocks", "blocs")}
        </span>
      </div>
      <svg
        viewBox="-215 -211 430 422"
        aria-label={tr(
          "Blocks by jurisdiction and law",
          "Blocs par compétence et loi",
        )}
      >
        {groups.map((g) => {
          const items = rows.filter((t) => (province ? t.code : t.slug) === g);
          const mid = ((start + items.length / 2) * step * Math.PI) / 180;
          return (
            <g key={g}>
              {items.map((t) => {
                const a = start++ * step;
                const desc =
                  t.title +
                  " · " +
                  names
                    .map(
                      (n, i) =>
                        n + " " + (status(t, i, data) === "done" ? "✓" : "—"),
                    )
                    .join(" · ");
                return (
                  <a
                    key={t.id}
                    href={taskLink(t, layer, from)}
                    aria-label={desc}
                    onFocus={() => set(t.id)}
                    onMouseEnter={() => set(t.id)}
                  >
                    <title>{desc}</title>
                    {colors.map((color, i) => {
                      const r = 57 + i * 29,
                        R = r + 27,
                        b = a + 1,
                        c = a + step - 1,
                        large = step > 182 ? 1 : 0;
                      return (
                        <path
                          key={i}
                          d={`M${point(r, b)}L${point(R, b)}A${R} ${R} 0 ${large} 1 ${point(R, c)}L${point(r, c)}A${r} ${r} 0 ${large} 0 ${point(r, b)}Z`}
                          opacity={focus < 0 || focus === i ? 1 : 0.18}
                          fill={
                            status(t, i, data) === "done" ? color : "#f0ede7"
                          }
                          stroke={t.id === selected ? "var(--ink)" : undefined}
                          strokeWidth=".7"
                        />
                      );
                    })}
                  </a>
                );
              })}
              <text
                x={Math.sin(mid) * 189}
                y={-Math.cos(mid) * 189 + 3}
                fill="#625d54"
              >
                {province
                  ? g.length > 8
                    ? g.slice(-7)
                    : g
                  : provinceCodes[g] || g.slice(0, 3).toUpperCase()}
              </text>
            </g>
          );
        })}
        <circle r="53" fill="none" stroke="#dbd5c9" />
        <text y="-1" fontSize="17" fontWeight="600">
          {error && !municipal ? "—" : ruleCount}
        </text>
        <text y="16">{tr("RULES", "RÈGLES")}</text>
      </svg>
      <div className="wheelKey">
        {names.map((name, i) => (
          <a
            key={name}
            href={
              province && !municipal
                ? "#layer-" + levels[i]
                : (municipal
                    ? locationPath(province!)
                    : province
                      ? "/jurisdictions/" + province + "/"
                      : "/contribute/?scope=provincial") +
                  (municipal || province ? "?" : "&") +
                  "layer=" +
                  levels[i] +
                  "#layers"
            }
            onMouseEnter={() => highlight(i)}
            onMouseLeave={() => highlight(-1)}
            onFocus={() => highlight(i)}
            onBlur={() => highlight(-1)}
          >
            <i style={{ background: colors[i] }} />
            {name} <b>{counts[i]}</b>
          </a>
        ))}
      </div>
      <a className="caption" href={taskLink(active, layer, from)}>
        {active.title} →
      </a>
      <p>
        {tr(
          "One ray per block. Read from Text inside to Meaning outside. The centre counts written rules. Pale cells lack evidence.",
          "Un rayon par bloc, du texte au sens. Le centre compte les règles écrites. Les cases pâles sont en attente.",
        )}
      </p>
    </div>
  );
}
