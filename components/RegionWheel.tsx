"use client";
import { useWheelHint } from "./WheelHint";
import { useState } from "react";
import { jurName } from "@/lib/i18n";
import { useCivic } from "./Civic";
import { useEvidence } from "./Evidence";
import {
  blocks,
  status,
  taskLink,
  levels,
  tree,
  writtenRuleBlocks,
} from "@/lib/regional-tasks";
import { provinceCodes } from "@/lib/province-work";
export default function RegionWheel({
  scope,
  province,
}: {
  scope: string;
  province?: string;
}) {
  const wheel = useWheelHint();
  const { tr, lang, live } = useCivic(),
    { data, error } = useEvidence(province === "toronto" ? tree : undefined);
  const rows = blocks(lang === "fr", scope, province);
  const [selected, set] = useState(""),
    [focus, highlight] = useState(-1);
  const national = scope === "base";
  const layer = (id: string) => national ? Math.min(3, data?.gates?.[id]?.accepted.length ?? 0) : 1;
  const names = [
    tr("Text", "Texte"),
    tr("Rules", "Règles"),
    tr("Logic", "Logique"),
    tr("Meaning", "Sens"),
  ];
  const colors = ["#dcd6ca", "#286856", "#39789c", "#734998"];
  const municipal = scope === "municipal";
  const from = national ? "nbc" : municipal ? "city" : province ? "province" : "hub";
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
  const ruleCount = writtenRuleBlocks(rows, data);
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
          const first = items[0];
          const title = !province
            ? jurName(g, live.jurisdictions.find((j) => j.slug === g)?.name || g, lang)
            : first.plan
              ? lang === "fr" ? first.title : first.plan.sourceDoc
              : g === "96103" ? "Ecological Reserve Act"
              : g === "S-10.2" ? "The Saskatchewan Commercial Innovation Incentive (Patent Box) Act"
              : first.title.split(" · ")[0];
          const hint = title.includes(g) || !province ? title : title + " (" + g + ")";
          const mid = ((start + items.length / 2) * step * Math.PI) / 180;
          return (
            <g key={g}>
              {items.map((t) => {
                const a = start++ * step;
                const desc =
                  (t.title.startsWith(title) ? "" : title + " — ") + t.title +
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
                    href={taskLink(t, layer(t.id), from)}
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
                            status(t, i, data) === "done" ? color : national && status(t, i, data) === "claimed" ? "#d99558" : "#f0ede7"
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
                x={Math.sin(mid) * (national ? 194 : 189)}
                y={-Math.cos(mid) * 189 + 3}
                {...wheel.label(hint)}
              >
                {national ? tr("Part ", "Partie ") + g : province
                  ? g.length > 8
                    ? g.slice(-7)
                    : g
                  : provinceCodes[g] || g.slice(0, 3).toUpperCase()}
              </text>
            </g>
          );
        })}
        <circle r="53" fill="none" stroke="#dbd5c9" />
        <text opacity={wheel.overlay ? 0 : 1} y="-1" fontSize="17" fontWeight="600">
          {error && (!municipal || province === "toronto") ? "—" : ruleCount}
        </text>
        <text opacity={wheel.overlay ? 0 : 1} y="16">{tr("RULE BLOCKS", "BLOCS DE RÈGLES")}</text>
        {wheel.overlay}
      </svg>
      <div className="wheelKey">
        {names.map((name, i) => (
          <a
            key={name}
            href={
              province
                ? "#layer-" + levels[i]
                : "/contribute/?scope=provincial&layer=" + levels[i] + "#layers"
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
      <a className="caption" href={taskLink(active, layer(active.id), from)}>
        {active.title} →
      </a>
      <p>
        {national ? tr("Each half represents one block. Read from Text inside to Meaning outside. Orange marks a claim.", "Chaque moitié représente un bloc, du texte au sens. L’orange indique une réservation.") : tr(
          "One ray per block. Read from Text inside to Meaning outside. The centre counts written rules. Pale cells lack evidence.",
          "Un rayon par bloc, du texte au sens. Le centre compte les règles écrites. Les cases pâles sont en attente.",
        )}
      </p>
    </div>
  );
}
