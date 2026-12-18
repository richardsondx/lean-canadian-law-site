import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { approved, evaluate, fingerprint, guide } from "../lib/meaning-guide.mjs";
import { verifyReviews } from "./verify-meaning-reviews.mjs";
const data = JSON.parse(readFileSync(process.argv[2] || "public/meaning-tables.json"));
let cases = 0;
for (const row of [...data.rules, ...data.readings]) {
  const draft = guide(row);
  assert(draft.heading && draft.intro && draft.questions.length === row.labels.length, row.id);
  assert(draft.questions.every(q => q.trim() && !q.includes("undefined")), row.id);
  assert(draft.citation && draft.mode && draft.type, row.id);
  if (draft.mode === "term") {
    assert.equal(row.bits,"0001");
    assert.equal(draft.options.length,2);
  }
  if (draft.mode === "options") assert.match(row.bits,/^01+$/);
  if (draft.mode === "limits") assert(draft.caution && !draft.challenge);
  if (!row.bits) {
    assert(["limits","read"].includes(draft.mode),row.id);
    continue;
  }
  if (draft.mode === "compare") {
    const {yes,no,index} = draft.contrast;
    assert.equal(row.bits[yes],"1");
    assert.equal(row.bits[no],"0");
    assert.equal(yes ^ no,1 << index);
  }
  if (draft.mode === "trigger") assert.equal(row.bits,"01",row.id);
  for (let i = 0; i < row.bits.length; i++) {
    const all = row.bits.length - 1;
    const result = evaluate(row.bits,all,i);
    assert.equal(result.outcome,row.bits[i]);
    if (result.example >= 0) assert.notEqual(row.bits[result.example],result.outcome);
    for (let bit = 1; bit <= all; bit <<= 1) {
      const partial = evaluate(row.bits,all ^ bit,i & ~bit);
      assert.equal(partial.outcome,row.bits[i] === row.bits[i^bit] ? row.bits[i] : "?");
    }
    cases++;
  }
}
const allRows = [...data.rules,...data.readings];
const linked = (rule, target, relation) => assert(allRows.some(r=>r.rule===rule &&
  r.context.some(c=>c.rule===target && (!relation || c.relation===relation))),rule+" → "+target);
linked("CC-445.2-2-a","CC-445.2-3","Possible exception");
for (const letter of "abc") {
  linked("CC-445.2-3","CC-445.2-3-"+letter);
  linked("CC-445.2-2-a","CC-445.2-3-"+letter);
}
linked("CC-7-1","CC-7-8-INFLIGHT");
linked("CC-220-b","CC-220");
linked("CWB-D-ESPOUSE","CWB-D-COHAB-1226");
linked("CC-701-2","CC-699-2","Wording for 699(2)(b)");
assert(allRows.find(r=>r.rule==="CLC-230-3").missing.some(x=>x.includes("regulations")));
const row = data.rules.find(r=>r.context.length);
const digest = await fingerprint(row);
const record = {
  author:"writer",reviewer:"reader",digest,accuracy:true,readability:true,
  review:"https://github.com/richardsondx/lean-canadian-law-site/pull/1#pullrequestreview-2"
};
const pr = {user:{login:"writer",id:1}};
const review = {user:{login:"reader",id:2,type:"User"},html_url:record.review,state:"APPROVED",
  body:"Meaning approved | readability + accuracy | " + row.id + " | " + digest};
const check = review => verifyReviews({[row.id]:record}, path => path.includes("/reviews/") ? review : pr);
await check(review);
for (const bad of [{body:""}, {state:"DISMISSED"}, {user:{...review.user,id:1}}])
  await assert.rejects(check({...review,...bad}));
assert(await approved(row,record));
assert(!await approved(row,undefined));
for (const bad of [{accuracy:false},{readability:false},{reviewer:record.author},{digest:"bad"}])
  assert(!await approved(row,{...record,...bad}));
for (const change of [{context:[{...row.context[0],text:"new wording"}]}, {missing:["new gap"]},{labels:["new"]},{title:"edited"},{scope:"new scope"},{bits:"1"}])
  assert(!await approved({...row,...change},record));
console.log(cases, "Lean cases, partial answers, review and revision checks passed");
