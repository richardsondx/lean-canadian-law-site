"use client";
import { useState } from "react";
import { coverageContent, provisionUrl } from "@/lib/coverage-content";
import { useLanguage } from "./LanguageProvider";

export default function CoverageExample({ id }: { id: string }) {
  const { lang } = useLanguage();
  const [selected, select] = useState(0);
  const entry = coverageContent[id];
  if (!entry?.cases) return null;

  const example = entry.cases[selected];
  return (
    <section className="lab">
      <small>
        § {entry.provision} · {lang === "fr" ? "Exemple interactif" : "Interactive example"}
      </small>
      <h3>{entry.question[lang]}</h3>
      <div className="choices" role="group" aria-label={lang === "fr" ? "Comparez les situations" : "Compare the facts"}>
        {entry.cases.map(({ facts }, index) => (
          <button key={facts.en} aria-pressed={selected === index} onClick={() => select(index)}>
            {facts[lang]}
          </button>
        ))}
      </div>
      <div className="answers" aria-live="polite">
        <p>{example.outcome[lang]}</p>
      </div>
      <a href={provisionUrl(entry.act, entry.provision, lang)}>Justice Canada ↗</a>
    </section>
  );
}
