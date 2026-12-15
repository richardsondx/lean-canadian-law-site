import records from "@/data/recovered-landings.json";
import type { SiteData } from "./site-data";

// First-parent registry transitions to done, verified against GitHub's
// merged_at (UTC) and merge_commit_sha for the listed pull requests.
const recovered: Record<string, { date: string; commit: string; pr: number }> =
  records;
export function completion(block: SiteData["blocks"][number], live: SiteData) {
  const recorded =
    block.landedOn ||
    live.claimHistory[block.id]?.find(
      (c) => c.state === "completed" && c.closed,
    )?.closed;
  if (recorded) return { date: recorded.slice(0, 10), pr: null };
  return recovered[block.id];
}
