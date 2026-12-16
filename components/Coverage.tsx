"use client";
import { useEffect, useState } from "react";
import { useCivic } from "./Civic";
import { labs } from "./Scenarios";
import files from "@/data/rule-files.json";
import stories from "@/data/stories.json";
import acts from "@/data/acts.json";
import { blockTitle } from "@/lib/i18n";

export default function Coverage({
  openBlock,
}: {
  openBlock: (id: string) => void;
}) {
  const { groups, tr, lang } = useCivic();
  const [expanded, toggle] = useState(false),
    [catalog, scope] = useState(false),
    [filter, choose] = useState(0),
    [q, search] = useState("");
  const blocks = groups.flatMap((g) =>
    g.items.map((b) => ({
      code: g.code,
      id: b.id,
      name: blockTitle(b.id, b.title, lang),
      act: g.title,
      ready: files.includes(b.id),
      demo: labs[b.id] ? b.id : "",
      story: stories.find((s) => s.block === b.id)?.key,
    })),
  );
  const ready = blocks.filter((b) => b.ready);
  const demos = ready.filter((b) => b.demo).length,
    insights = ready.filter((b) => b.story).length;
  const rows = catalog
    ? acts.map((a) => ({
        code: a.code,
        id: "",
        name: a[lang],
        act: a.code,
        ready: ready.some((b) => b.code === a.code),
        demo: ready.find((b) => b.code === a.code && b.demo)?.id,
        story: stories.find((s) => s.act === a.code)?.key,
      }))
    : blocks;
  const filtered = rows.filter(
    (r) =>
      (!filter ||
        [false, !r.demo, !r.story, !!r.demo && !!r.story, !r.ready][filter]) &&
      (!catalog && filter > 0 && filter < 4 ? r.ready : true) &&
      [r.name, r.act, r.code, r.id]
        .join(" ")
        .toLowerCase()
        .includes(q.toLowerCase()),
  );
  function read(id: string) {
    openBlock(id);
    toggle(false);
    requestAnimationFrame(() =>
      document
        .querySelector(".reader article")
        ?.scrollIntoView({ block: "start" }),
    );
  }
  function gap(kind: "example" | "story", row: (typeof rows)[number]) {
    const subject = row.id
      ? `${row.name} (${row.id}) — ${row.act}`
      : `${row.name} (${row.code})`;
    const task = kind === "example"
      ? tr("interactive example", "exemple interactif")
      : tr("Explorer story", "récit pour Explorer");
    const details = kind === "example"
      ? tr(
          "Describe the inputs, a fictional test case, the expected result and one boundary case.",
          "Décris les données à saisir, un cas fictif, le résultat attendu et un cas limite.",
        )
      : tr(
          "Outline a short narrative with a fictional character, a decision and its consequences under the cited provisions.",
          "Propose un court récit avec un personnage fictif, une décision et ses conséquences selon les dispositions citées.",
        );
    const repo = "https://github.com/richardsondx/lean-canadian-law-site";
    const prompt = tr(
      `Propose an ${task} for ${subject} on https://law.nshipyard.com/library/. Check ${repo} and its open issues for existing work first. If covered, return the link. Otherwise identify the audience and the question to answer. Verify the relevant section against the official Justice Laws website and cite its URL. ${details} Provide English and French copy. Flag missing rules or uncertain results. If authorized, file one suggestion issue in ${repo} and return its link. Otherwise return the complete draft.`,
      `Propose un ${task} pour ${subject} sur https://law.nshipyard.com/library/. Vérifie d’abord le dépôt ${repo} et ses tickets ouverts. Si le sujet est déjà traité, renvoie le lien. Sinon, précise le public visé et la question à résoudre. Vérifie l’article pertinent sur le site officiel des lois de la Justice et cite son URL. ${details} Fournis les textes en français et en anglais. Signale les règles manquantes ou les résultats incertains. Si tu y es autorisé, ouvre un seul ticket dans ${repo} et renvoie son lien. Sinon, fournis le brouillon complet.`,
    );
    return <PromptButton key={lang} prompt={prompt} label={`${task} · ${subject}`} />;
  }
  return (
    <section className="coverage">
      <button
        className="coverToggle"
        aria-expanded={expanded}
        onClick={() => toggle(!expanded)}
      >
        <strong>
          {tr("Coverage", "Couverture")} {expanded ? "−" : "+"}
        </strong>
        {[
          [
            ready.length,
            blocks.length,
            tr("Readable blocks", "Blocs lisibles"),
          ],
          [
            demos,
            ready.length,
            tr("Interactive examples", "Exemples interactifs"),
          ],
          [
            insights,
            ready.length,
            tr("Explorer stories", "Récits dans Explorer"),
          ],
        ].map(([n, total, name]) => (
          <span key={name}>
            {name}{" "}
            <b>
              {n}/{total}
            </b>
            <progress value={n} max={Number(total) || 1} />
          </span>
        ))}
      </button>
      {expanded && (
        <div className="coverageBody">
          <div className="choices">
            {[
              tr("Rule blocks", "Blocs de règles"),
              tr("All federal Acts", "Lois fédérales"),
            ].map((l, i) => (
              <button
                key={l}
                aria-pressed={catalog === !!i}
                onClick={() => {
                  scope(!!i);
                  choose(0);
                  search("");
                }}
              >
                {l} · {i ? acts.length : blocks.length}
              </button>
            ))}
          </div>
          <p>
            {catalog
              ? tr(
                  "An Act counts once if any part has a dedicated example or story.",
                  "Une loi compte une fois dès qu’une partie dispose d’un exemple ou d’un récit.",
                )
              : tr(
                  "Find readable blocks that still need a custom example or story. Citation maps and general charts are counted separately.",
                  "Repérez les blocs lisibles sans exemple ou récit dédié. Les cartes et graphiques généraux sont exclus.",
                )}
          </p>
          <p>
            {tr(
              "Copy a prompt from an empty slot and paste it into your agent to suggest an example or story.",
              "Copiez la consigne dans la colonne voulue et collez-la dans votre agent pour proposer un exemple ou un récit.",
            )}
          </p>
          <input
            type="search"
            value={q}
            onChange={(e) => search(e.target.value)}
            placeholder={tr("Search coverage…", "Rechercher…")}
          />
          <select
            aria-label={tr("Coverage filter", "Filtre de couverture")}
            value={filter}
            onChange={(e) => choose(+e.target.value)}
          >
            {[
              tr("All", "Tout"),
              tr("Missing example", "Sans exemple"),
              tr("Missing story", "Sans récit"),
              tr("Both available", "Les deux disponibles"),
              tr("Awaiting rules", "Règles en attente"),
            ].map((l, i) => (
              <option value={i} key={l}>
                {l}
              </option>
            ))}
          </select>
          <small aria-live="polite">
            {filtered.length} {tr("results", "résultats")}
          </small>
          <div className="coverageScroll">
            <table className="compactGrid">
              <thead>
                <tr>
                  <th>{catalog ? tr("Act", "Loi") : tr("Block", "Bloc")}</th>
                  <th>{tr("Example", "Exemple")}</th>
                  <th>{tr("Story", "Récit")}</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((r) => (
                  <tr key={r.id || r.code}>
                    <td>
                      {!r.id ? (
                        <a href={"/explore/?act=" + r.code}>{r.name}</a>
                      ) : r.ready ? (
                        <button onClick={() => read(r.id)}>{r.name}</button>
                      ) : (
                        <a href={"/b/" + r.id + "/"}>{r.name} →</a>
                      )}
                      <small>
                        {r.act}
                        {!r.ready && tr(" · Awaiting rules", " · En attente")}
                      </small>
                    </td>
                    <td>
                      {r.demo ? (
                        <button onClick={() => read(r.demo!)}>
                          ✓ {tr("Try", "Essayer")}
                        </button>
                      ) : (
                        gap("example", r)
                      )}
                    </td>
                    <td>
                      {r.story ? (
                        <a href={"/explore/?story=" + r.story + "#stories"}>
                          ✓ {tr("View", "Voir")}
                        </a>
                      ) : (
                        gap("story", r)
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}

function PromptButton({ prompt, label }: { prompt: string; label: string }) {
  const { tr } = useCivic();
  const [status, setStatus] = useState<"idle" | "copied" | "error">("idle");
  useEffect(() => {
    if (status === "idle") return;
    const timer = setTimeout(() => setStatus("idle"), 2500);
    return () => clearTimeout(timer);
  }, [status]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(prompt);
      setStatus("copied");
    } catch {
      const field = document.createElement("textarea");
      field.value = prompt;
      field.style.position = "fixed";
      field.style.opacity = "0";
      const previous = document.activeElement;
      document.body.appendChild(field);
      try {
        field.select();
        setStatus(document.execCommand("copy") ? "copied" : "error");
      } catch {
        setStatus("error");
      } finally {
        field.remove();
        if (previous instanceof HTMLElement) previous.focus({ preventScroll: true });
      }
    }
  }

  const text = status === "copied" ? tr("✓ Copied", "✓ Copié")
    : status === "error" ? tr("Copy failed · Retry", "Échec · Réessayer")
    : tr("Copy prompt", "Copier la consigne");
  return (
    <button type="button" className="gap" onClick={copy}
      aria-label={`${text} · ${label}`} aria-live="polite">
      {text}
    </button>
  );
}
