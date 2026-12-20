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

// A fresh lift can land before the next semantic replay. Preserve the coherent
// snapshot's inventory, but update Layer 3 for those same completed blocks.
export function liftOverlay(snapshot, feed) {
  const picture = feed.federalPicture;
  const eligible = snapshot.blocks.filter(b => b.status === "done");
  if (!Array.isArray(feed.blocks)) return snapshot.federalPicture;
  const current = new Map(feed.blocks.map(b => [b.id, b]));
  const stages = {}, claims = {};
  let updated = false;
  let lifted = 0, held = 0, bilingual = 0;
  for (const b of eligible) {
    const row = current.get(b.id);
    const valid = row?.status === "done" && row.rules === b.rules &&
      ["logic-lifted", "bilingual-m3-verified", "prose-encoded"].includes(picture?.blockStages?.[b.id]);
    const source = valid ? picture : snapshot.federalPicture;
    updated ||= valid;
    const stage = source.blockStages[b.id] ?? "prose-encoded";
    stages[b.id] = stage;
    const claim = source.blockLiftClaims?.[b.id];
    if (claim) claims[b.id] = claim;
    if (stage !== "prose-encoded") lifted++;
    else if (claim?.state === "claimed") held++;
    if (stage === "bilingual-m3-verified") bilingual++;
  }
  if (!updated) return snapshot.federalPicture;
  return { ...snapshot.federalPicture, blockStages: stages, blockLiftClaims: claims,
    layers: { ...snapshot.federalPicture.layers, lifting: {
      blocksLifted: lifted, blocksLiftClaimed: held, bilingualVerified: bilingual,
    } } };
}

// Build only. A new block absent from the last replay can contribute zero
// verified IDs only if the same pinned revision has no targets for it.
export function snapshotReport(feed, report, targets) {
  const known = new Set(report.blocks.map(r => r.block));
  const missing = feed.blocks.filter(b => b.status === "done" && !known.has(b.id));
  if (!missing.length) {
    validatePair(feed, report);
    return report;
  }
  const targeted = new Set(Object.values(targets).map(t => t.block));
  if (Object.keys(targets).length !== report.totals.bindings ||
      missing.some(b => targeted.has(b.id) || report.checks.some(c => c.block === b.id))) {
    throw Error("Missing proof coverage for targeted block");
  }
  const extended = { ...report, blocks: [...report.blocks,
    ...missing.map(b => ({block: b.id, encoded: b.rules, verified: 0}))],
    totals: { ...report.totals, encoded: report.totals.encoded + missing.reduce((n,b) => n+b.rules, 0) }};
  validatePair(feed, extended);
  return extended;
}

// Only expose a separate Logic inventory when every eligible stage and total agrees.
export function consistentLifts(feed) {
  const p = feed.federalPicture;
  const done = feed.blocks.filter(b => b.status === "done");
  if (!done.length || p?.layers?.coverage?.blocksDone !== done.length) return false;
  let lifted = 0, claimed = 0, bilingual = 0;
  for (const b of done) {
    const stage = p.blockStages?.[b.id];
    if (!["prose-encoded", "logic-lifted", "bilingual-m3-verified"].includes(stage)) return false;
    if (stage !== "prose-encoded") lifted++;
    if (stage === "bilingual-m3-verified") bilingual++;
    if (p.blockLiftClaims?.[b.id]?.state === "claimed") {
      if (stage !== "prose-encoded") return false;
      claimed++;
    }
  }
  const counts = p.layers.lifting;
  return counts?.blocksLifted === lifted && counts.blocksLiftClaimed === claimed &&
    counts.bilingualVerified === bilingual;
}
