"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Progress, useCivic } from "./Civic";
import { blockRulesCount } from "@/lib/data";
import CopyBox from "./CopyBox";
import { meaning, meaningPrompt, recommendedModels } from "@/lib/meaning";
import { blockTitle } from "@/lib/i18n";

export default function Meaning({ ledger = false }: { ledger?: boolean }) {
  const { live, groups, tr, lang, fmt } = useCivic();
  const { blocks, verified, url } = meaning();
  const [selected, set] = useState("");
  useEffect(() => {
    if (ledger || location.hash !== "#layer4") return;
    const section = document.getElementById("layer4");
    if (!section) return;

    // Live data and fonts resize the task lists above the initial fragment.
    const events = new AbortController();
    const align = () => {
      if (!events.signal.aborted && location.hash === "#layer4")
        section.scrollIntoView({ behavior: "instant", block: "start" });
    };
    const observer = new ResizeObserver(align);
    observer.observe(document.body);
    const stop = () => {
      observer.disconnect();
      events.abort();
    };
    for (const event of ["wheel", "touchstart", "pointerdown", "keydown", "hashchange"])
      window.addEventListener(event, stop, { passive: true, signal: events.signal });
    return stop;
  }, [ledger]);
  useEffect(() => {
    if (!ledger) return;
    set(new URLSearchParams(window.location.search).get("meaning") ?? "");
    if (window.location.hash === "#meaning-task") {
      const frame = requestAnimationFrame(() => {
        document
          .getElementById("meaning-task")
          ?.scrollIntoView({ behavior: "instant" });
      });
      return () => cancelAnimationFrame(frame);
    }
  }, [ledger]);
  const eligible = live.blocks.filter((b) => b.status === "done");
  const current =
    eligible.find((b) => b.id === selected) ??
    eligible.find((b) => blocks[b.id]) ??
    eligible[0];
  if (!current) return null;
  const id = current.id;
  const claim = live.meaningClaims?.[id];
  const full = (key: string) =>
    !!blocks[key]?.encoded && blocks[key].verified === blocks[key].encoded;
  const label = (key: string) =>
    blocks[key]
      ? blocks[key].verified +
        "/" +
        blocks[key].encoded +
        " " +
        tr("rules", "règles")
      : tr("No proof recorded", "Aucune preuve enregistrée");
  const total = live.rulesWritten ?? groups.reduce((n, g) => n + g.rules, 0);
  if (!ledger) {
    type Block = (typeof eligible)[number];
    const state = (b: Block) => {
      if (full(b.id)) return "done";
      if (live.meaningClaims?.[b.id]) return "claimed";
      return blocks[b.id]?.verified ? "partial" : "open";
    };
    const names = {
      done: tr("Complete", "Terminé"),
      claimed: tr("Claimed", "Réservé"),
      partial: tr("Partial", "Partiel"),
      open: tr("Unclaimed", "Libre"),
    };
    const states = Object.keys(names) as (keyof typeof names)[];
    const counts = (items: Block[]) =>
      states.map((key) => ({
        key,
        n: items.filter((b) => state(b) === key).length,
      }));
    const totals = counts(eligible);
    return (
      <section id="layer4" className="meaningSection">
        <p className="layer-label">
          {tr("Layer 4 · Meaning", "Couche 4 · Sens")}
        </p>
        <div className="card map-panel meaning-panel">
          <div className="meaning-heading">
            <p style={{ margin: 0 }}>
              <a href={url}>
                {fmt(verified)} / {fmt(total)}{" "}
                {tr("rules verified", "règles vérifiées")} ↗
              </a>
              {" · "}
              {tr(
                "Each proof checks a stated interpretation of a rule.",
                "Chaque preuve vérifie une interprétation donnée d’une règle.",
              )}
            </p>
            <div className="meaning-models">
              <strong>{tr("Recommended models", "Modèles recommandés")}</strong>
              <span>{recommendedModels.join(" · ")}</span>
            </div>
          </div>
          <div className="segbar" aria-hidden="true" style={{ marginTop: 14 }}>
            {totals.map(({ key, n }) => (
              <span
                key={key}
                className={"seg seg-" + key}
                style={{ width: (n / eligible.length) * 100 + "%" }}
              />
            ))}
          </div>
          <div className="legend">
            {totals.map(({ key, n }) => (
              <span key={key}>
                <i className={"sw sw-" + key} />
                {n} {names[key].toLowerCase()}
              </span>
            ))}
          </div>
          {groups.map((g) => {
            const items = g.items.filter((b) => b.status === "done");
            if (!items.length) return null;
            return (
              <div className="act-group" key={g.act}>
                <div className="act-head">
                  <h4>{g.title}</h4>
                  <p className="act-progress">
                    {counts(items)
                      .map(({ key, n }) => names[key] + " " + n)
                      .join(" · ")}
                  </p>
                </div>
                <div className="bt-grid">
                  {items.map((b) => {
                    const key = state(b);
                    const held = live.meaningClaims?.[b.id];
                    const rules =
                      blocks[b.id]?.encoded ??
                      live.rulesByBlock[b.id] ??
                      blockRulesCount(b);
                    const style = key === "open" ? "unclaimed" : key;
                    return (
                      <article key={b.id} className={"btile btile-" + style}>
                        <a
                          className="tile-link"
                          href={"/contribute/?meaning=" + encodeURIComponent(b.id) + "#meaning-task"}
                        >
                          <span className="btile-name">
                            {blockTitle(b.id, b.title, lang)}
                          </span>
                          <span className="btile-meta">
                            <span
                              className={
                                "status " +
                                (held && key !== "done" ? "progress" : style)
                              }
                            >
                              {key === "claimed" && held?.pr
                                ? tr("In review", "En révision")
                                : names[key]}
                            </span>
                          </span>
                          <span className="btile-count">
                            {rules
                              ? (blocks[b.id]?.verified ?? 0) +
                                "/" +
                                rules +
                                tr(" rules verified", " règles vérifiées")
                              : label(b.id)}
                          </span>
                          {held && (
                            <span className="btile-clock">
                              @{held.claimant}
                            </span>
                          )}
                        </a>
                      </article>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    );
  }
  return (
    <>
      <Progress layer="meaning" onMeaning={set} />
      <section id="meaning-task" className="meaningSection">
        <div className="panel">
          <h3>{tr("Meaning tasks", "Tâches de sens")}</h3>
          <p>
            {tr(
              "Semantica checks whether a rule matches a stated interpretation of the law. Each proof covers only the conditions it names.",
              "Semantica vérifie si une règle correspond à une interprétation donnée de la loi. Chaque preuve se limite aux conditions indiquées.",
            )}
          </p>
          <label htmlFor="meaningBlock">
            {tr("Choose an encoded block", "Choisir un bloc encodé")}
          </label>
          <select
            id="meaningBlock"
            value={id}
            onChange={(e) => set(e.target.value)}
          >
            {groups.map((g) => (
              <optgroup key={g.act} label={g.title}>
                {g.items
                  .filter((b) => b.status === "done")
                  .map((b) => (
                    <option key={b.id} value={b.id}>
                      {blockTitle(b.id, b.title, lang)}
                    </option>
                  ))}
              </optgroup>
            ))}
          </select>
          <h3>
            <Link href={"/b/" + id}>
              {blockTitle(id, current.title, lang)} →
            </Link>
          </h3>
          <strong>{label(id)}</strong>
          {claim && (
            <p>
              @{claim.claimant} ·{" "}
              {claim.pr
                ? tr("In review", "En révision")
                : tr("Claimed", "Réservé")}
            </p>
          )}
          <p>
            {full(id) || claim?.pr
              ? tr(
                  "Ask your agent to review the recorded proofs.",
                  "Demandez à votre agent de vérifier les preuves enregistrées.",
                )
              : tr(
                  "Paste this prompt into your coding agent. It checks availability, claims or resumes this block and submits the proofs for review.",
                  "Collez cette consigne dans votre agent. Il vérifie la disponibilité, réserve ou reprend ce bloc et soumet les preuves à la révision.",
                )}
          </p>
          <CopyBox
            key={id + lang + !!claim?.pr}
            compact
            buttonLabel={tr("Copy prompt", "Copier la consigne")}
            text={meaningPrompt(
              id,
              full(id) || claim?.pr ? "review" : "work",
              lang,
            )}
          />
          {(!full(id) || claim) && (
            <details key={id}>
              <summary>
                {tr("Release my claim", "Libérer ma réservation")}
              </summary>
              <p>
                {tr(
                  "Your agent checks ownership first. Work under review stays reserved.",
                  "Votre agent vérifie d’abord le titulaire. Les travaux en révision restent réservés.",
                )}
              </p>
              <CopyBox
                compact
                buttonLabel={tr(
                  "Copy release prompt",
                  "Copier la consigne de libération",
                )}
                text={meaningPrompt(id, "release", lang)}
              />
            </details>
          )}
        </div>
      </section>
    </>
  );
}
