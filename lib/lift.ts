import snapshot from "@/data/coverage-snapshot.json";
import { meaning } from "./meaning";
import type { SiteData } from "./site-data";

// A verified interpretation can be reused even when only part of a block is covered.
// Only the federal stage establishes that the Layer 3 integration has landed.
export function proofForLift(live: SiteData, id: string) {
  const proof = (live.meaningCoverage ?? meaning()).blocks[id];
  return proof?.verified > 0 ? proof : undefined;
}

export function reuseLabel(proof: { verified: number; encoded: number }, lang: string) {
  const count = proof.verified + "/" + proof.encoded;
  return lang === "fr" ? `Sens · ${count} règles vérifiées` : `Meaning · ${count} rules verified`;
}

export function integrationLabel(lang: string) {
  return lang === "fr" ? "Intégrer la logique existante" : "Integrate existing logic";
}

export function proofSources(live: SiteData, id: string) {
  if (live.meaningCoverage && live.meaningCoverage.sha !== snapshot.sha) return [];
  const sources: Record<string, string[]> = snapshot.proofModules;
  return (sources[id] ?? []).map(name => ({
    name: name.split(".").at(-1) + ".lean",
    href: "https://github.com/richardsondx/lean-canadian-law/blob/" +
      snapshot.sha + "/" + name.replaceAll(".", "/") + ".lean",
  }));
}
