import { test } from "node:test";
import assert from "node:assert/strict";
import { identify } from "../app/bills/bill.ts";
import { agents, guidePrompt } from "../app/bills/prompt.ts";
const b = identify("C-3");
test("accepts plain numbers and both parliamentary URL formats", () => {
  for (const v of [
    "Bill c3",
    "C‑3",
    "projet de loi C-3",
    "https://www.parl.ca/DocumentViewer/en/45-1/bill/C-3/royal-assent",
    "https://www.parl.ca/legisinfo/fr/projet-de-loi/45-1/c-3",
  ])
    assert.deepEqual(identify(v), b);
  assert.equal(identify("S-2", "44-1").session, "44-1");
  assert.equal(
    identify("https://fakeparl.ca/legisinfo/en/bill/45-1/c-3"),
    null,
  );
});
test("only ChatGPT and Claude are offered", () =>
  assert.deepEqual(Object.keys(agents), ["ChatGPT", "Claude"]));
for (const agent of Object.keys(agents))
  for (const fr of [true, false])
    test(agent + (fr ? " FR" : " EN"), () => {
      const text = guidePrompt(b, agent, "Question?", fr);
      for (const phrase of [
        agent,
        b.url,
        "Question?",
        "CaLaw.Basic",
        fr ? "Ce qui a été vérifié" : "What was checked",
        fr ? "Couverture inconnue" : "Coverage unknown",
        fr ? "modèle créé pour ce guide" : "model created for this guide",
        fr ? "avec Lean et avec Semantica" : "Lean and Semantica actually ran",
        fr ? "règles modélisées" : "encoded rules",
        '<main id="bill-guide">',
        "color-scheme:only light;background:#fff;color:#202124",
        "color:inherit;-webkit-text-fill-color:currentColor",
        "svg text{fill:currentColor}",
        fr ? "4,5:1" : "4.5:1",
        fr ? "Vérification formelle non exécutée" : "Formal checks not run",
      ])
        assert.ok(text.includes(phrase));
      assert.doesNotMatch(text, /JSON|reviewId|paste the reply/i);
    });
