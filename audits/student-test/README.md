# Would a student understand the guide?

17 December 2026 · English local preview · Federal snapshot 969a5b08

**Keep the drafts behind review.** In a walkthrough of 40 guides across 31 blocks, 4 passed, 11 were partly understandable and 25 failed. The most important change is to decide what a student should learn before deciding what to ask.

I used a secondary-school reader with no assumed legal training as the audience. I read the wording and questions, checked the meaning of the outputs and ran the guides in Chrome at 390px. I tried the example and then all No on all 30 interactive guides. I also reviewed 10 reading guides. The sample deliberately mixes the allowance example, difficult cases, short readings, different legal functions and edited comparisons. It is not random. The numbers describe this sample only. No students participated and no editorial approvals were granted.

[Individual decisions and repairs](scorecard.md) · [Rendered wording and outcomes](evidence.json) · [Full review queue](triage.csv)

## What a passing lesson looks like

The pension floor guide asks whether a monthly pension can drop from one quarter to the next, explains the comparison and says it cannot calculate the reader’s payment. A student can explain the point without doing a legal analysis. The document guide names both documents and both destinations. Its result tells readers what completing those steps does **not** decide. Three of the four passes were reading guides. This small sample is a reason to try simpler formats, not evidence that interactive learning is worse.

## First lesson to redesign

**What does “allowance” mean in the Old Age Security Act?**

Here, “allowance” is the name of a particular government payment. Part III is the part of the Act that sets out the rules for that payment.

Imagine two letters. One says a payment is the Allowance under Part III of the Old Age Security Act. The other says a school provides a travel allowance. Which one uses the word the way this Act does?

**The first letter.** Both use the word “allowance”, but only the first identifies the payment this definition refers to. This definition alone cannot tell you who qualifies or how much they receive.

This is a proposed teaching example based on OASP-2-ALLOWANCE. The existing proof is about the definition. Do not claim that the proof verified the invented letters or make an eligibility decision from these inputs. A useful follow-up would link to the relevant eligibility provision with its own coverage status.

## Changes to the generator, in priority order

1. **Preserve the actual task in the data.** Export the rule kind, actor, parent provision, referenced terms, condition roles, effect and limits from source records. Include the exact proposition checked by the proof. A label like “definition” alone is insufficient. CC-737-2-a mentions a percentage, but the executable table only confirms that a fine was imposed. CC-215-3 needs a contributor to resolve whether the input represents a sentencing limit. Avoid converting identifiers into prose by spacing out capitals.
2. **Choose a format by what the proof can answer.** For a term, show an example and a near miss. For a single trigger, show what follows when it holds. For a process, list who does what, when, and for whom. For a penalty, distinguish maximum from prediction. For arithmetic, expose a calculator only when a verified numerical evaluator exists. For unresolved references or missing parent context, show the gap to the contributor and withhold a public conclusion.
3. **Make every question answerable.** Mark each fact as observable, supplied by a scenario, determined by a court or dependent on another rule. Ask about observable facts. Supply legal findings as explicit assumptions or link to their own reviewed explanation. Never make a student decide the conclusion. Split compound inputs only with an explicit mapping back to the original predicate and test every combination.
4. **Make each outcome explain the change.** Store reviewed phrases for true, false and unknown outcomes. A failed trigger does not prove its opposite. Use the existing evaluator for the result and the smallest decisive set of answers. Show one changed fact, its previous value and the new consequence. Keep proof qualifications and technical notes accessible without placing them inside questions.
5. **Test comprehension before approval.** Ask a reader unfamiliar with the provision to describe the situation, explain one unfamiliar word, predict what changes if one fact changes, and state what the guide cannot decide. Record their own words. If a reader can only repeat the rule or guess at a label, return the guide for revision. Verify source accuracy separately. Include the scenario, dependencies and explanatory copy in the review digest.

## What can be automated now

The [offline triage script](../../scripts/student-triage.mjs) proposes a first review step for every guide. It does not change public output. Run `node scripts/student-triage.mjs > audits/student-test/triage.csv` from the site root.

Of 2,169 interactive guides, 757 return the sole answer unchanged, 565 have a very short “Is this true?” prompt, and 203 contain a question of at least 30 words. These flags overlap. A one-input rule can teach a useful consequence, so these counts are leads, not failing grades.

The prototype routes 18 cases to a scope check first, including missing parent wording, questions asking for a conclusion and potential confusion between a deadline and a sentence. It sends the allowance to a term comparison and the surcharge to an arithmetic scope check. It infers categories from text and cannot reliably classify all rules. Replace those heuristics with structured source fields before using any route automatically in production.

**Pilot recommendation.** Start with the 18 scope checks, then compare the original allowance, applicant, benefit and supplement guides with new term comparisons. Ask students to classify a fresh example and explain why. Track whether they mistake a definition for eligibility. That is a more meaningful success measure than quiz completion.
