// Run with a freshly generated site-data.json before a static export.
import { readFileSync, writeFileSync } from "node:fs";
const { generatedAt, contributors, submissions, finishedEvents } = JSON.parse(readFileSync(process.argv[2], "utf8"));
if (!contributors?.length || !generatedAt) throw new Error("Missing contributor feed");
const dates = new Map(submissions.open.map(p => [p.number, p.updatedAt]));
for (const c of contributors) {
  for (const p of c.waiting.openPrs) p.updatedAt = dates.get(p.number);
}
writeFileSync("data/contributor-snapshot.json", JSON.stringify({ snapshotAt: generatedAt, contributors, finishedEvents }, null, 1) + "\n");
