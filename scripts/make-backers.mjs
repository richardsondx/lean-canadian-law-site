// Refreshes data/tokenfuel-backers.json, the snapshot behind the /backers
// page, from a public TokenFuel contributors JSON feed once one exists.
//
//   node scripts/make-backers.mjs
//
// The feed URL comes from the TOKENFUEL_FEED_URL environment variable, or
// from tokenfuel.backersFeedUrl in data/site-config.json. When neither is
// set, or the fetch or validation fails, the committed snapshot is left
// completely untouched and the script says so. Nothing is ever half-written.
//
// Expected feed shape (an array, or an object holding one under
// "contributions" or "backers"): each entry is
//   { "name": "Display Name", "amount": 25, "date": "2026-12-09" }
// Dates may carry a time; timestamps use the Toronto calendar day. Entries are
// never merged by name: two people can share a name, and the date is what
// tells their contributions apart.
import { torontoDay } from "../lib/toronto.mjs";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const snapshotPath = join(root, "data", "tokenfuel-backers.json");

function bail(message) {
  console.log(`make-backers: ${message} Snapshot left untouched.`);
}

const config = JSON.parse(readFileSync(join(root, "data", "site-config.json"), "utf8"));
const feedUrl = process.env.TOKENFUEL_FEED_URL || config?.tokenfuel?.backersFeedUrl || null;

if (!feedUrl) {
  bail("no feed URL configured (set TOKENFUEL_FEED_URL or tokenfuel.backersFeedUrl in data/site-config.json).");
  process.exit(0);
}

try {
  const res = await fetch(feedUrl);
  if (!res.ok) throw new Error(`feed answered HTTP ${res.status}`);
  const payload = await res.json();
  const raw = Array.isArray(payload) ? payload : payload?.contributions ?? payload?.backers;
  if (!Array.isArray(raw)) throw new Error("feed JSON holds no contributions array");

  const contributions = raw.map((entry, i) => {
    const name = typeof entry?.name === "string" ? entry.name.trim() : "";
    const amount = typeof entry?.amount === "number" ? entry.amount : Number(entry?.amount);
    const date = typeof entry?.date === "string" ? torontoDay(entry.date) : "";
    if (!name) throw new Error(`entry ${i} has no name`);
    if (!Number.isFinite(amount) || amount < 0) throw new Error(`entry ${i} has an unusable amount`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date))) throw new Error(`entry ${i} has an unusable date`);
    return { name, amount, date };
  });
  contributions.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));

  const today = torontoDay(new Date());
  const previous = JSON.parse(readFileSync(snapshotPath, "utf8"));
  const data = {
    note: previous.note,
    source: "TokenFuel contributors feed",
    generatedAt: today,
    contributions,
  };
  writeFileSync(snapshotPath, JSON.stringify(data, null, 2) + "\n");
  console.log(`make-backers: wrote data/tokenfuel-backers.json with ${contributions.length} contribution(s) from the feed.`);
} catch (err) {
  bail(`refresh failed (${err.message}).`);
  process.exitCode = 1;
}
