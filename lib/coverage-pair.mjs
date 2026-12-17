// Check every denominator. Equal grand totals can mask swapped or missing blocks.
export function validatePair(feed, report) {
  const fail = () => { throw Error("Inconsistent registry and proof coverage"); };
  if (!Number.isFinite(Date.parse(feed.generatedAt)) || !Array.isArray(feed.blocks) ||
      !Array.isArray(report.blocks) || report.schema !== "calaw-semantic-coverage/2" ||
      !report.blocks.length || !feed.meaningClaims || Array.isArray(feed.meaningClaims) ||
      typeof feed.meaningClaims !== "object") fail();
  const ids = new Set(), done = new Map();
  for (const b of feed.blocks) {
    if (typeof b.id !== "string" || !/^[a-z0-9_-]+$/.test(b.id) || ids.has(b.id)) fail();
    ids.add(b.id);
    if (b.status === "done") done.set(b.id, b.rules);
  }
  for (const claim of Object.values(feed.meaningClaims)) {
    if (!claim || typeof claim.claimant !== "string" || !claim.claimant.trim() ||
        !(Number.isSafeInteger(claim.issue) || Number.isSafeInteger(claim.pr))) fail();
  }
  let encoded = 0, verified = 0;
  for (const row of report.blocks) {
    if (!Number.isSafeInteger(row.encoded) || row.encoded <= 0 ||
        !Number.isSafeInteger(row.verified) || row.verified < 0 || row.verified > row.encoded ||
        done.get(row.block) !== row.encoded || !done.delete(row.block)) fail();
    encoded += row.encoded;
    verified += row.verified;
  }
  if (done.size || encoded !== report.totals?.encoded || verified !== report.totals?.verified ||
      encoded !== feed.blocksSummary?.rulesWritten || report.blocks.length !== feed.blocksSummary.done) fail();
}
