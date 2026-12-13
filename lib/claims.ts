
export type ClaimStatus = "unclaimed" | "claimed" | "in-review" | "done";
export interface Block { id: string; title: string; act: string; scope: string; status: ClaimStatus; holder: string | null; claimIssue: number | null; claimedOn: string | null; landedOn: string | null; updated: string; notes: string; verifications: unknown[]; dependsOn?: string[]; pr?: number | null; prRules?: number | null; }
// The claim lease: 48 hours, renewed for 48 hours by each recorded
// progress event. In this read model the registry entry's `updated`
// date is the last recorded progress event, so the lease runs 48 hours
// from the later of claimedOn and updated. The 14 day hard ceiling and
// Steward's extension on recorded evidence live in the federal
// protocol; the mirror records no extension field, so nothing here
// models one.
export const LEASE_DAYS = 2;
export function leaseExpiry(claimedOn: string, lastUpdate: string): string {
  const base = new Date(lastUpdate > claimedOn ? lastUpdate : claimedOn);
  base.setUTCDate(base.getUTCDate() + LEASE_DAYS);
  return base.toISOString().slice(0, 10);
}
export function leaseState(block: Block, today: string): "none" | "active" | "lapsed" {
  if (block.status !== "claimed" && block.status !== "in-review") return "none";
  if (!block.claimedOn) return "active";
  return leaseExpiry(block.claimedOn, block.updated) >= today ? "active" : "lapsed";
}
/**
 * Fix claims (docs/finding-protocol.md in the federal repo). A confirmed
 * finding converts into a fix claim on the desk by itself: the
 * independent determination names the fix and its fix-id, and the reporter holds a
 * first claim window of FIX_WINDOW_DAYS from the determination date.
 * After the window, the fix opens to anyone, under the same lease rules
 * as a block claim. No fix claims stand today, because no finding has
 * been confirmed yet; this type is the shape they will arrive in.
 */
export const FIX_WINDOW_DAYS = 7;
export interface FixClaim { fixId: string; findingId: string; title: string; repo: string; determinedOn: string; reporterGithub: string | null; }
/** The desk refuses a second live claim on the same block. GitHub issues are the live desk; this site is its read model. */
export function canClaim(block: Block, openClaimBlockIds: string[], today: string): { ok: boolean; reason: string } {
  if (block.status === "done") return { ok: false, reason: "Block is done. Verify it instead: a judge run needs no claim." };
  if (openClaimBlockIds.includes(block.id)) return { ok: false, reason: "An open Claim issue exists for this block. The registry can lag the issues, so the issue wins." };
  if (leaseState(block, today) === "active") return { ok: false, reason: "A live claim holds this block. Pick another block or run a judge pass, which needs no claim." };
  return { ok: true, reason: "Block is free to claim. Open the Claim issue before any encoding." };
}
/** Canonical statement hash: checked in CI before Lean runs, so a duplicate or changed statement stops early. */
export function statementHash(blockId: string, scope: string): string {
  let h = 5381; const s = blockId + "|" + scope;
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0;
  return "stmt-" + h.toString(16).padStart(8, "0");
}
