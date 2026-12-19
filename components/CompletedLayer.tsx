"use client";
import type { ReactNode } from "react";
import { useLanguage } from "./LanguageProvider";

export default function CompletedLayer({ title, done, total, credit, children }: {
  title: string;
  done: number;
  total: number;
  credit?: ReactNode;
  children: ReactNode;
}) {
  const fr = useLanguage().lang === "fr";
  if (!total || done !== total) return <>{children}</>;
  return (
    <details className="completedLayer">
      <summary>
        <span className="act-bar-name">{title}</span>
        <span className="layerCompleteLabel">✓ {fr ? "Terminé" : "Complete"}</span>
        <span>{done}/{total} {fr ? "blocs" : "blocks"}</span>
        {credit}
        <span className="layerToggle">
          <span>{fr ? "Afficher le niveau" : "Show layer"}</span>
          <span>{fr ? "Masquer le niveau" : "Hide layer"}</span>
          <span aria-hidden="true">▾</span>
        </span>
      </summary>
      {children}
    </details>
  );
}
