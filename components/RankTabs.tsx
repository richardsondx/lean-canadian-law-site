"use client";
import { useState, useEffect } from "react";
import { scopes, type Scope } from "./RegionalRanks";
import { useLanguage } from "./LanguageProvider";

export function useRankScope(board = false) {
  const [scope, set] = useState<Scope>("overall");
  useEffect(() => {
    function sync() {
      const value = new URL(location.href).searchParams.get("scope");
      set(
        scopes.find((s) => s === value) ??
          (board && location.hash === "#local" ? "municipal" : "overall"),
      );
    }
    sync();
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, [board]);
  function select(key: Scope) {
    if (key === scope) return;
    const url = new URL(location.href);
    url.searchParams.set("scope", key);
    if (board) url.hash = "local";
    history.pushState(null, "", url);
    set(key);
  }
  return { scope, select };
}
export function RankTabs({ scope, select }: ReturnType<typeof useRankScope>) {
  const fr = useLanguage().lang === "fr";
  const labels = fr
    ? ["Ensemble", "Fédéral", "Provincial", "Municipal"]
    : ["Overall", "Federal", "Provincial", "Municipal"];
  return (
    <div
      className="rankTabs"
      role="group"
      aria-label={
        fr
          ? "Contributions par ordre de gouvernement"
          : "Contributions by jurisdiction"
      }
    >
      {scopes.map((key, i) => (
        <button
          key={key}
          aria-pressed={key === scope}
          onClick={() => select(key)}
        >
          {labels[i]}
        </button>
      ))}
    </div>
  );
}
