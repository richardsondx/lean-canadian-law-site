// node scripts/meaning.mjs ../lean-canadian-law [ref]
// Use the first published v2 report for each Toronto day, retaining the
// end-of-day counts when multiple reports landed that day.
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { torontoDay } from "../lib/toronto.mjs";
const git = (...args) =>
  execFileSync("git", args, {
    cwd: process.argv[2],
    encoding: "utf8",
    maxBuffer: 32e6,
  });
const file = "semantic/coverage.json";
const history = {};
for (const line of git(
  "log",
  "--first-parent",
  "--reverse",
  "--format=%H %cI",
  process.argv[3] || "origin/main",
  "--",
  file,
)
  .trim()
  .split("\n")) {
  const [sha, stamp] = line.split(" ");
  const report = JSON.parse(git("show", sha + ":" + file));
  if (report.schema !== "calaw-semantic-coverage/2") continue;
  const rows = report.blocks.filter((b) => b.verified);
  if (rows.reduce((n, b) => n + b.verified, 0) !== report.totals.verified)
    throw Error(sha);
  history[torontoDay(stamp)] = {
    sha,
    blocks: Object.fromEntries(
      rows.map(({ block, verified, encoded }) => [
        block,
        { verified, encoded },
      ]),
    ),
  };
}
if (!Object.keys(history).length) throw Error("No coverage reports");
writeFileSync(
  new URL("../data/meaning.json", import.meta.url),
  JSON.stringify(history, null, 2) + "\n",
);
