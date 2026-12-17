"use client";

import { useEffect, useState } from "react";
import progress from "@/data/progress.json";
import { displayDate, torontoDay } from "@/lib/toronto.mjs";

type Counts = { done: number; lifted: number; at: string };
// Published site-data snapshot dca0991c, before the December expansion.
const baseline: Counts = { done: 58, lifted: 46, at: "2026-12-13T15:54:33.210Z" };
const key = "law.logic.last-view.v1";

export default function LogicNotice({ done, lifted, at, fr }: Counts & { fr: boolean }) {
  const [previous, setPrevious] = useState<Counts | null>(null);
  useEffect(() => {
    if (!at || at <= progress.generatedAt || done <= 0 || lifted > done) return;
    try {
      const saved = JSON.parse(localStorage.getItem(key) || "null");
      if (saved && Number.isInteger(saved.done) && Number.isInteger(saved.lifted) &&
          saved.done > 0 && saved.lifted >= 0 && saved.lifted <= saved.done &&
          Number.isFinite(Date.parse(saved.at)) && saved.at < at &&
          (saved.done !== done || saved.lifted !== lifted)) {
        setPrevious(saved);
      }
      if (!saved?.at || saved.at < at) localStorage.setItem(key, JSON.stringify({done, lifted, at}));
    } catch { /* The public comparison also works without browser storage. */ }
  }, [at, done, lifted]);

  if (!at || at <= progress.generatedAt || done <= 0 || lifted > done || at < baseline.at) return null;
  const locale = fr ? "fr-CA" : "en-CA";
  const pct = (value: number) => value.toLocaleString(locale, {style: "percent", maximumFractionDigits: 1});
  const ratio = lifted / done;
  const ref = previous ?? baseline;
  const expanded = done > ref.done && lifted >= ref.lifted && ratio < ref.lifted / ref.done;
  const since = previous
    ? (fr ? "Depuis votre dernière visite" : "Since your last visit")
    : (fr ? "Depuis le " : "Since ") + displayDate(torontoDay(ref.at), locale, {month:"short",day:"numeric",year:"numeric"});
  const title = expanded
    ? (fr ? "Pourquoi le pourcentage a baissé" : "Why coverage fell")
    : (fr ? "Comment lire ce pourcentage" : "How coverage works");
  const explanation = expanded
    ? fr
      ? "Chaque bloc de règles terminé entre dans le calcul, même si sa logique reste à formaliser."
      : "Every completed rule block counts toward the total, even before its logic is lifted."
    : fr ? "Ce pourcentage indique la part des blocs de règles terminés dont la logique est formalisée."
      : "Coverage is the share of completed rule blocks lifted into typed logic.";
  return (
    <aside className="logic-notice" aria-label={title} role="status">
      <div className="logic-notice-rate" dir="ltr">
        {expanded && <>{pct(ref.lifted / ref.done)} <span>→</span> </>}{pct(ratio)}
      </div>
      <div>
        <strong>{title}</strong>
        <p>{expanded && <>{since}{fr ? ", les blocs de règles terminés sont passés de " : ", completed rule blocks grew from "}<b>{ref.done}</b>{fr ? " à " : " to "}<b>{done}</b>{lifted === ref.lifted
          ? (fr ? `, et le nombre de blocs formalisés est resté à ${lifted}.` : `, while the lifted count stayed at ${lifted}.`)
          : (fr ? `, et les blocs formalisés de ${ref.lifted} à ${lifted}.` : `. The number of lifted blocks rose from ${ref.lifted} to ${lifted}.`)} </>}{explanation}</p>
      </div>
    </aside>
  );
}
