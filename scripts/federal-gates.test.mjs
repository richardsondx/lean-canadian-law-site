import { strict as assert } from "node:assert";
import { rulesBlocker, meaningBlocker, logicComplete } from "../lib/federal-gates.ts";
const block = { id: "target", act: "Criminal Code (C-46)", status: "unclaimed", dependsOn: ["base"] };
const base = { id:"base", status:"in-review" };
assert.equal(rulesBlocker({...block,act:"Unknown"},[],{}),"text");
assert.equal(rulesBlocker(block,[],{}),"base");
assert.equal(rulesBlocker(block,[base],{}),"base");
for (const status of ["done","claimed","in-review"])
  assert.equal(rulesBlocker({...block,status},[],{}),undefined);
assert.equal(rulesBlocker(block,[],{target:{issue:1}}),undefined);
base.status="done";
assert.equal(rulesBlocker(block,[base],{}),undefined);
assert.equal(meaningBlocker("claimed",undefined,null,0),"rules");
assert.equal(meaningBlocker("done","prose-encoded",null,0),"logic");
for (const stage of ["logic-lifted","bilingual-m3-verified"]) {
  assert.ok(logicComplete(stage));
  assert.equal(meaningBlocker("done",stage,null,0),undefined);
}
assert.equal(meaningBlocker("done",undefined,{pr:2},0),undefined);
assert.equal(meaningBlocker("done",undefined,null,1),undefined);
