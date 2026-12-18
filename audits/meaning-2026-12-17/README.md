# Can a reader use the Meaning guides?

17 December 2026 · Local English preview · Federal snapshot 969a5b08

**Keep the general release behind review.** A reader should be able to say what situation a guide addresses, answer it without decoding legal shorthand, and explain what changed. The current templates frequently fail those tests. This is a usability inspection, not a study with members of the public or a legal accuracy sign-off.

## What to fix first

1. **Explain the decision the rule actually makes.** In [CC-222-4](http://localhost:3137/library/?block=cc-homicide-causation&rule=CC-222-4#meaning-guide), the statement lists three kinds of culpable homicide. The proof tests the residual classification after excluding two. Answering yes to murder gives a negative result. A reader could easily take that to mean murder was outside the listed categories. Name the narrow question in the heading and explain exactly what a negative answer excludes. A citation alone won't solve this.
2. **Replace technical flags with answerable questions.** [Old Age Security](OASP-2-APPLICANT.png) asks about “Deemed applied” and places a bilingual interpretation note before the questions. A reader needs to know who is applying and what would count as evidence. Keep translation commentary with the proof. In [the third-party definition](CC-278.11-2.png), “Prosecutor” and “Accused” do not say which person the reader should classify.
3. **Do not ask the public to resolve a whole provision in one click.** [Robbery](CC-343.png) puts four alternatives in a single 95-word question. Model the alternatives as separate facts upstream and verify the combination. Splitting the question visually without checking how the answers recombine could change its meaning.
4. **Give each menu item a distinctive purpose.** In the probation conditions block, 32 entries share “How does this rule apply to the court?” before the identifier. Name the specific obligation or restriction first. Preserve the citation as secondary text.
5. **Explain when a reading guide stops short of a calculation.** The [termination guide](CLC-230-1.png) refers to a whole-week minimum but doesn't tell the reader how to find it. Link to the applicable threshold and make missing inputs explicit.

## Changes checked during the audit

- The [aircraft guide](CC-7-1-result.png) distinguishes an event involving a qualifying plane from an event on board a flight ending in Canada. The exact Yes, Yes, Yes, No, No example displays the first route. The other route and a negative case were exercised separately. See [Criminal Code section 7](https://laws-lois.justice.gc.ca/eng/acts/C-46/section-7.html).
- The [documents example](CC-278.3-3-result.png) names the two documents and the two recipients. Its interpretation of the combined recipient input needs independent confirmation against the proof and [section 278.3](https://laws-lois.justice.gc.ca/eng/acts/C-46/section-278.3.html).
- Results identify the provision, show the rule at the point of decision and list decisive facts. Generated wording remains a draft. Some rule statements are long or use specialized language.
- The provision reader comes first. The guide can be reached directly and an unmatched provision no longer silently selects a different guide. [Card badges](cards.png) count verified rules, independently of editorial approval or example coverage.
- On the original matched sample of 22 interactive guides, the median distance from guide start to first button fell from 647 to 540 pixels at 390px width after consolidating the instructions. This measures scrolling within the guide, not time to comprehension. See [before](before.json) and [after consolidation](consolidated.json).

## Full scan and limitations

The [review queue](review-queue.csv) covers 2,562 guides. Regenerate with `node scripts/audit-meaning.mjs`. Flags overlap and indicate where to inspect, not automatic failures.

| Signal | Guides |
|---|---:|
| Generic yes/no outcome text, even with rule and facts now visible | 2,164 of 2,169 interactive |
| Generic heading | 1,976 |
| Introduction identical to the encoded statement | 1,560 |
| Menu wording reused within a block before the rule ID | 569 |
| At least one “Is this true?” prompt followed by three words or fewer | 565 |
| Introduction at least 60 words | 533 |
| At least one question of 30 words or more | 203 |

The [browser sample](sample.json) intentionally includes extreme cases, normal examples, and edited comparisons across 21 blocks. It uses the saved data in Chrome at 1,366 and 390 pixels. It checks selection, layout, example and restore behavior. The sample isn't a random estimate of defect frequency. No approval was issued.
