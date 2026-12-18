// Offline review aid only. No record here approves a guide or changes rule execution.
// node scripts/student-triage.mjs > audits/student-test/triage.csv
import {readFileSync} from "node:fs";
import {guide} from "../lib/meaning-guide.mjs";
const data = JSON.parse(readFileSync(process.argv[2] ?? 'public/meaning-tables.json'));
const counts = new Map();
const quote = v => '"' + v.replaceAll('"','""') + '"';
console.log("rule,block,suggested_first_step,proof_category,flags,reader_question,preview");
for (const row of [...data.rules,...data.readings]) {
  const g = guide(row);
  const category = row.scope.match(/for (\w+) before overrides/)?.[1] ?? "unclassified";
  const flags = [];
  if (row.bits === "01") flags.push("one answer copied");
  if (g.questions.some(v => /^Is this true\? /.test(v) && v.split(/\s+/).length <= 6)) flags.push("fragment");
  if (row.labels.some(v=>/^(determine whether|whether)\b/i.test(v))) flags.push("asks for conclusion");
  if (row.labels.some(v=>/\b(no|not|never|unless|without)\b/i.test(v))) flags.push("check negative answer");
  if (/\b(not encoded|this block|block oas|prose conditions|variable |external gap|in this encoding)/i.test(g.intro)) flags.push("internal language");
  if (g.questions.some(v=>v.split(/\s+/).length >= 30)) flags.push("compound or long question");
  if (/^in any other case/i.test(g.intro)) flags.push("missing parent");
  if (row.bits && g.yes.startsWith("Your answers meet")) flags.push("generic outcome");
  const term = row.title.match(/^[“"']([^”"']+)[”"'] means\b/i)?.[1];
  const route =
    flags.includes("missing parent") || flags.includes("asks for conclusion") ||
    (category === "penalty" && /within .*years/i.test(row.labels.join(" "))) ? "check scope first" :
    term ? "term and contrast" :
    !row.bits ? "reading only" :
    category === "penalty" ? "penalty limits" :
    /\d+%/.test(row.title) ? "check arithmetic scope" :
    category === "definition" ? "inspect definition" :
    row.bits === "01" ? "single trigger and consequence" :
    flags.includes("fragment") || flags.includes("compound or long question") ? "repair inputs" :
    "test scenario";
  counts.set(route,1+(counts.get(route)??0));
  const prompt = term ? 'What does “'+term+'” mean in this Act?' : g.heading;
  console.log([row.rule,row.block,route,category,flags.join(" | "),prompt,
    "http://localhost:3137/library/?block="+encodeURIComponent(row.block)+"&rule="+encodeURIComponent(row.rule)+"#meaning-guide"].map(quote).join(","));
}
console.error(Object.fromEntries(counts));
