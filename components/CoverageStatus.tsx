"use client";

import { useLanguage } from "./LanguageProvider";
import { useSiteData } from "@/lib/site-data";
import snapshot from "@/data/coverage-snapshot.json";
import { repo } from "@/lib/meaning";

export default function CoverageStatus() {
  const { lang } = useLanguage();
  const { meaningCoverage } = useSiteData();
  const { sha, date } = meaningCoverage ?? snapshot;
  const fr = lang === "fr";
  return (
    <p role="status" data-coverage={meaningCoverage ? "live" : "snapshot"}
       style={{ fontSize: "0.9rem", lineHeight: 1.6, overflowWrap: "anywhere" }}>
      <strong>{meaningCoverage
        ? (fr ? "Couverture en direct" : "Live coverage")
        : (fr ? "Instantané · Données possiblement périmées" : "Snapshot · Coverage may be outdated")}</strong>
      {" · "}{date.slice(0, 10)} UTC{" · "}
      <a href={repo + "/blob/" + sha + "/semantic/coverage.md"}>
        Source {sha.slice(0, 8)} ↗
      </a>
      {!meaningCoverage && <><br />{fr
        ? "Les suggestions sont suspendues jusqu’à la validation des données en direct."
        : "Task suggestions are paused until live coverage and claims are confirmed."}</>}
    </p>
  );
}
