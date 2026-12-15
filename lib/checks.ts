import type { useSiteData } from "./site-data";

export const CHECK_GOAL = 5;
type Site = ReturnType<typeof useSiteData>;

export function reviewRecords(block: Site["blocks"][number]) {
  return (block.verifications ?? []).filter(value => {
    if (!value || typeof value !== "object") return false;
    const { layer, kind } = value as Record<string, unknown>;
    const type = layer ?? kind;
    return type === "second-reading" || type === "cross-family-judge";
  });
}

export function checksRun(site: Site, block: Site["blocks"][number]) {
  // The registry can include reviews missing from the activity feed.
  // Both sources describe the same work, so never add their totals.
  return Math.max(site.judgingHistory[block.id]?.length ?? 0, reviewRecords(block).length);
}

export function checkProgress(count: number, lang: string) {
  if (count >= CHECK_GOAL) {
    return lang === "fr"
      ? `${count} vérifications effectuées · Objectif atteint`
      : `${count} checks completed · Goal reached`;
  }
  return lang === "fr"
    ? `Vérifications effectuées · ${count} sur ${CHECK_GOAL}`
    : `${count} of ${CHECK_GOAL} checks completed`;
}
