import type { SiteData } from "./site-data";

// Verified against the federal repo's merge history. Split claims and
// renamed blocks can have no completed claim under the final block ID.
const landings: Record<string, number> = {
  "ita-capital-gains-core": 78,
  "cc-parties-defences": 893,
  "cc-sexual-activity-evidence": 1100,
  "cc-theft-robbery": 1123,
  "cc-sentencing-principles": 1124,
  "ei-self-employed-benefits": 1064,
  "ei-benefit-repayment": 1054,
  "cpp-survivor-death-entitlement": 968,
  "cpp-post-retirement-sharing": 1057,
  "cpp-admin-core": 1089,
  "eta-import-goods": 1039,
  "eta-imported-taxable-supplies": 1061,
  "eta-interprovincial-imports": 1086,
  "csfa-loans-agreements": 891,
};

export function coveragePr(live: SiteData, block: SiteData["blocks"][number]) {
  const { id } = block;
  const current = live.claimsByBlock[id]?.pr ?? block.pr ?? live.prsByBlock[id];
  if (block.status !== "done") return { n: current, check: false };

  const landed = live.claimHistory[id]?.find(h => h.state === "completed" && h.pr)?.pr;
  const n = landed ?? landings[id] ?? current;
  if (n) return { n, check: false };

  // Early rules landed directly on main. Identify a check explicitly
  // so readers don't mistake its PR for the original rules submission.
  return { n: live.judgingHistory[id]?.find(h => h.pr)?.pr, check: true };
}
