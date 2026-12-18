// Run with the same tables.json the reviewer inspected. Never writes approvals.
import { readFileSync } from "node:fs";
import { guide, approved, fingerprint } from "../lib/meaning-guide.mjs";
const read = path => JSON.parse(readFileSync(path, "utf8"));
const tables = read(process.argv[3] ?? "public/meaning-tables.json");
const reviews = read("data/meaning-reviews/approved.json");
const rows = [...tables.rules, ...tables.readings];
const id = process.argv[2];
if (!id || id === "--queue") {
  for (const row of rows) if (!await approved(row,reviews[row.id]))
    console.log([row.block,row.rule,row.id,row.bits ? "interactive" : "reading"].join("\t"));
} else {
  const row = rows.find(r => r.id === id);
  if (!row) throw Error("Unknown semantic ID");
  const draft = guide(row);
  const digest = await fingerprint(row);
  console.log(JSON.stringify({
    id, digest, approvalLine: "Meaning approved | readability + accuracy | " + id + " | " + digest, rule: row.rule, block: row.block,
    source: "https://github.com/richardsondx/lean-canadian-law/blob/" + tables.revision + "/" + row.source,
    statement: row.title, scope: row.scope, limits: row.limits, draft,
    inputs: row.labels.map((label,i) => ({label, question: draft.questions[i], hint: draft.hints[i]})),
    cases: Array.from(row.bits,(result,m) => ({
      answers: row.labels.map((_,i) => m & (1 << i) ? "yes" : "no"),
      result: result === "1" ? draft.yes : draft.no
    })),
    approved: await approved(row,reviews[id])
  }, null, 2));
}
