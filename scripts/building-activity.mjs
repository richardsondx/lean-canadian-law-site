// Run before a static build with gh authenticated. Never publish partial API failures as zeros.
import { execFileSync } from "node:child_process";
import { writeFileSync, readFileSync } from "node:fs";
import { torontoDay } from "../lib/toronto.mjs";
const read = (name) => JSON.parse(readFileSync("data/" + name + ".json"));
const api = (path) =>
  JSON.parse(
    execFileSync("gh", ["api", path], { encoding: "utf8", maxBuffer: 32e6 }),
  );
const today = torontoDay(new Date());
const dates = Array.from({ length: 7 }, (_, i) =>
  new Date(Date.parse(today) + (i - 6) * 86400000).toISOString().slice(0, 10),
);
const owner = "richardsondx";
const repos = new Map(
  read("jurisdictions")
    .jurisdictions.slice(1, 11)
    .map((j) => [j.repo, j.slug]),
);
for (const t of read("building").tasks) repos.set(t.repo, t.scope);
const rows = [];
for (const [repo, scope] of repos) {
  const path = "repos/" + owner + "/" + repo;
  let meta;
  try {
    meta = api(path);
  } catch (e) {
    if (!String(e.stderr).includes("404")) throw e;
    rows.push({ repo, scope, days: null });
    continue;
  }
  if (meta.private) throw Error("Expected public repository");
  const commits = new Map();
  for (let page = 1; ; page++) {
    const batch = api(
      path +
        "/commits?per_page=100&page=" +
        page +
        "&since=" +
        dates[0] +
        "T00:00:00Z",
    );
    for (const c of batch)
      commits.set(c.sha, torontoDay(c.commit.committer.date));
    if (batch.length < 100) break;
  }
  const days = dates.map(
    (date) => [...commits.values()].filter((d) => d === date).length,
  );
  rows.push({ repo, scope, days });
}
writeFileSync(
  "data/building-activity.json",
  JSON.stringify({ dates, rows }, null, 2) + "\n",
);
