"use client";

import { useLanguage } from "./LanguageProvider";

export function ResearchLibrary({ footer = false }: { footer?: boolean }) {
  const french = useLanguage().lang === "fr";
  const title = french
    ? "Bibliothèque de recherche en droit fédéral"
    : "Federal Law Research Library";
  const href = french ? "/research-library/?lang=fr" : "/research-library/";
  if (footer) return <a href={href}>{title}</a>;
  return (
    <a className="research-entry" href={href}>
      <strong>{title}</strong>
      <span>
        {french
          ? "Recherchez parmi 10 595 règles, consultez le code Lean et les audits ou enregistrez une copie hors ligne."
          : "Search 10,595 rules, inspect Lean code and audit records, or save a copy for offline research."}
      </span>
      <b>{french ? "Explorer" : "Open library"} →</b>
    </a>
  );
}
