// node scripts/audit-meaning.mjs > review-queue.csv
import {readFileSync} from "node:fs";
import {guide} from "../lib/meaning-guide.mjs";
const tables = JSON.parse(readFileSync(process.argv[2] ?? "public/meaning-tables.json"));
const rows = [...tables.rules,...tables.readings].map(row => ({...row,...guide(row)}));
const words = text => text.trim().split(/\s+/).length;
const frequency = key => {
  const totals = new Map();
  for (const row of rows) totals.set(row[key], (totals.get(row[key]) ?? 0)+1);
  return r => totals.get(r[key]) >= 10;
};
const generic = frequency("heading"), genericResult = frequency("yes");
function selector(r) {
  const label = r.type === "Word in context" || r.heading.length > 55 ? r.heading : r.type + " · " + r.intro;
  return r.block + "|" + (label.length > 85 ? label.slice(0,82) + "…" : label);
}
const names = new Map();
for (const r of rows) names.set(selector(r), (names.get(selector(r)) ?? 0) + 1);
const checks = {
  missingContext: r => r.missing.length > 0,
  paused: r => r.mode === "limits",
  outsideJudgment: r => r.facts.some(f => /\b(in force|prescribed|satisfied|eligible|ineligible|in accordance with|reasonable grounds)\b/i.test(f)),
  shortCondition: r => r.conditions?.some(group=>group.items.some(item=>words(item)<=3)),
  denseContext: r => r.context.some(c=>!c.via && words(c.wording)>80),
  genericOutcome: r => !!r.bits && r.mode !== "limits" && genericResult(r),
  genericHeading: generic,
  repeatedChoice: r => names.get(selector(r)) > 1,
  unchangedIntro: r => r.title === r.intro,
  longIntro: r => words(r.intro) >= 60,
  shortPrompt: r => r.facts.some(q => words(q) <= 3),
  longPrompt: r => r.questions.some(q => words(q) >= 30),
  technicalNote: r => /\b(encoding|encoded|unencoded|external gap|bilingual note|prose debt|design plan|cc-\w+-)\b/i.test(r.intro)
};
const keys = Object.keys(checks);
const quote = s => '"' + String(s).replaceAll('"','""') + '"';
const findings = rows.map(r=>({r,flags:keys.filter(k=>checks[k](r))}));
console.error(Object.fromEntries(keys.map(k=>[k,findings.filter(f=>f.flags.includes(k)).length])));
console.log('rule,block,format,review_flags,longest_question_words,preview');
for(const {r,flags} of findings.sort((a,b)=>b.flags.length-a.flags.length)){
  console.log([r.rule,r.block,r.mode,flags.join(' | '),Math.max(0,...r.questions.map(words)),
    'http://localhost:3137/library/?block='+encodeURIComponent(r.block)+'&rule='+encodeURIComponent(r.rule)+'#meaning-guide'].map(quote).join(","));
}
