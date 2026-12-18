import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { approved, evaluate, fingerprint, guide } from "../lib/meaning-guide.mjs";
import { verifyReviews } from "./verify-meaning-reviews.mjs";
const data = JSON.parse(readFileSync(process.argv[2] || "public/meaning-tables.json"));
import { factGroups } from "../lib/public-explanation.mjs";
assert.equal(factGroups("0110",2),null);
assert.equal(factGroups("1111",2),null);
assert.deepEqual(factGroups("0100",2),{required:1,excluded:2,any:0});
assert.deepEqual(factGroups("0000000000010101",4),{required:9,excluded:0,any:6});
let cases = 0, grouped = 0;
for (const row of [...data.rules, ...data.readings]) {
  const draft = guide(row);
  assert(draft.heading && draft.intro && draft.questions.length === row.labels.length, row.id);
  assert(draft.questions.every(q => q.trim() && !q.includes("undefined")), row.id);
  assert(draft.citation && draft.mode && draft.type, row.id);
  if (draft.conditions) {
    // Reconstruct the result from exactly the facts shown on screen.
    const groups = factGroups(row.bits,row.labels.length);
    assert(groups && draft.mode !== "limits");
    const presented = [groups.required,groups.excluded,groups.any].filter(Boolean)
      .map(mask => draft.facts.filter((_,i)=>mask & (1<<i)));
    assert.deepEqual(draft.conditions.map(group=>group.items),presented);
    for (let i=0;i<row.bits.length;i++) {
      const yes = draft.facts.map((_,j)=>!!(i & (1<<j)));
      const check = mask => yes.filter((_,j)=>!!(mask & (1<<j)));
      const matches = check(groups.required).every(Boolean) && !check(groups.excluded).some(Boolean)
        && (!groups.any || check(groups.any).some(Boolean));
      assert.equal(matches,row.bits[i]==="1",row.id);
    }
    grouped++;
  }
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
console.log(grouped, "guides with exact fact groups");
const draftFor=rule=>guide(allRows.find(r=>r.rule===rule));
assert.equal(draftFor("CC-430-4-b").type,"Court procedure");
assert.match(draftFor("CC-715-44-RJP").intro,/through someone else/);
assert.equal(draftFor("CC-715.59-1").steps.length,3);
assert.match(draftFor("CC-291-2").steps[0][1],/signature/);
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

// Test the behaviour of the public explanation layer independently of the
// selected semantic IDs. A new document must still invalidate review.
const casesByRule = rule=>allRows.find(r=>r.rule===rule);
linked("CC-692-3-B","CC-692-2");
for (const letter of "ABC") linked("CC-732.2-5-D","CC-732.2-5-"+letter);
const appeal=casesByRule("CC-692-3-B");
const rerouted={...appeal,id:"new-binding",rule:"CC-NEW",context:appeal.context.filter(c=>c.provision!=="692(2)")};
assert.equal(guide(appeal).notes.filter(([name])=>name.startsWith("Appeal route")).length,2);
assert.equal(guide(rerouted).notes.filter(([name])=>name.startsWith("Appeal route")).length,1);
assert.notEqual(await fingerprint(appeal),await fingerprint({...appeal,context:rerouted.context}));
assert(draftFor("CC-273-3").notes.some(([,s])=>s.includes("ten years")));
assert.equal(draftFor("CC-215-3").mode,"limits");
assert.equal(draftFor("CWB-D-ROI").sources.length,5);
assert(draftFor("CLC-230-3").sources.some(s=>s.url.endsWith("/section-30.html")));
for(const [q,fragment] of [["At least 13 weeks","is included"],["More than 13 weeks","outside"],["Not less than 13 weeks",""]]){
  const hint=guide({...appeal,labels:[q],id:"new",title:"Duration",context:[]}).hints[0];
  if(fragment) assert(hint.includes(fragment)); else assert.equal(hint,"");
}
for(const row of allRows) {
  const draft=guide(row);
  for (const [k,s] of draft.notes) assert(k&&s&&!s.includes("undefined"),row.rule);
  for (const source of draft.sources) assert.match(source.url,/^https:\/\/(laws-lois\.justice\.gc\.ca|www\.canada\.ca|decisions\.scc-csc\.ca)\//);
}
