// Generates data/activity.json from the federal repo's own git history:
// commits per day (author date) across the full history of
// ~/workspace/lean-canadian-law. Run by hand when the chart needs a refresh:
//   node scripts/make-activity.mjs
// Nothing is smoothed or filled in: days with no commits do not appear,
// and the counts are exactly what git log reports.
import { torontoDay } from "../lib/toronto.mjs";
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const repo =
  process.env.ACTIVITY_REPO ||
  join(
    dirname(fileURLToPath(import.meta.url)),
    "..",
    "..",
    "lean-canadian-law",
  );
const out = execFileSync(
  "git",
  [
    "-C",
    repo,
    "log",
    process.env.ACTIVITY_REF || "HEAD",
    "--pretty=%aI%x00%H%x00%an%x00%s",
  ],
  { maxBuffer: 64 * 1024 * 1024, encoding: "utf8" },
);
const entries = new Map();
for (const line of out.trimEnd().split("\n")) {
  const [authoredAt, sha, name, ...subject] = line.split("\0");
  if (!authoredAt) continue;
  const date = torontoDay(authoredAt);
  if (!entries.has(date)) entries.set(date, []);
  entries.get(date).push({ sha, name, title: subject.join(" ") });
}
const days = [...entries.keys()]
  .sort()
  .map((date) => ({
    date,
    commits: entries.get(date).length,
    updates: entries.get(date),
  }));
writeFileSync(
  join(dirname(fileURLToPath(import.meta.url)), "..", "public", "commits.json"),
  JSON.stringify(Object.fromEntries(entries)),
);
const total = days.reduce((n, d) => n + d.commits, 0);
const today = torontoDay(new Date());
const data = {
  note: `Commits per day in the federal repo (richardsondx/lean-canadian-law), counted from its own git history with scripts/make-activity.mjs on ${today}. Author dates in America/Toronto, full history, nothing added or smoothed.`,
  generatedOn: today,
  repo: "richardsondx/lean-canadian-law",
  total,
  from: days.length ? days[0].date : null,
  to: days.length ? days[days.length - 1].date : null,
  days: days.map(({ date, commits }) => ({ date, commits })),
};
writeFileSync(
  join(dirname(fileURLToPath(import.meta.url)), "..", "data", "activity.json"),
  JSON.stringify(data, null, 2) + "\n",
);
console.log(
  `Wrote data/activity.json: ${total} commits over ${days.length} days.`,
);
