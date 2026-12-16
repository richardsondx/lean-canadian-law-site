# A bill page Canadians can test

**Recommendation for Lean Canadian Law · 15 December 2026 · internal draft**

Give a bill its own permanent address under `/bills/45-1/c-22/`. Link it from the Law Library and, eventually, the affected statutory sections. Keep proposed rules out of current-law results and completion counts. Start with one curated page. Add a searchable Bills index once readers have several bills to choose from. The [project’s mission](https://law.nshipyard.com/about/) makes the unit of work a question someone can actually resolve.

## A two-minute demonstration

A reader sees a claim that every provider must keep six months of records. Ask them to predict the answer before trying the page.

1. Select six months of metadata with no excluded details. The period fits. The bill alone creates no such blanket duty.
2. Change only the duration to seven. The proposed regulation exceeds its authority under paragraph 5(2)(d).
3. Change the records to browsing history and reduce the period to one month. Subsection 5(4) still excludes it. A field labelled “metadata” might reveal browsing history in combination with other fields. That factual assessment needs evidence.
4. Ask what would settle the original question. Find the applicable instrument, effective date, provider class, fields and duration. Check separately for a provider-specific order. A reader may be unable to learn whether an order exists.

That last answer is the public benefit. Canadians can ask a more precise question of a provider or elected representative. A journalist can cite the exact limit. A reviewer can challenge one assumption and supply a counterexample. Use hypothetical inputs only. No one needs to upload real logs.

## Reading the bill

[LEGISinfo](https://www.parl.ca/legisinfo/en/bill/45-1/c-22) recorded the Senate’s December 14 decision not to insist and listed assent as pending. The [English](https://www.parl.ca/DocumentViewer/en/45-1/bill/C-22/third-reading) and [French](https://www.parl.ca/documentviewer/fr/45-1/projet-loi/C-22/troisieme-lecture) Commons prints are dated June 18. Read them with the [House response reproduced in the Senate record](https://sencanada.ca/en/content/sen/chamber/451/debates/114db_2026-12-14-e?language=e). This is a selected analysis pending final-text review.

| Question | What the sources support |
| --- | --- |
| What changes for an investigation? | [Criminal Code s. 487.012](https://laws-lois.justice.gc.ca/eng/acts/c-46/section-487.012.html?wbdisable=true) already permits targeted preservation of data held at the time of a demand. Proposed s. 487.0121 would let officers compel confirmation of a telecom relationship with reasonable grounds to suspect an offence and investigative assistance, subject to limits including privilege and medical information. Proposed s. 487.0142 puts specified subscriber information before a justice or judge on sworn evidence. A faster way to identify the right provider could help investigators. Even confirmation can reveal a sensitive association. |
| How broad is retention? | Clause 41, proposed ss. 5 and 7. Class-wide rules could affect people under no individual suspicion. The schedule starts empty in the Commons print. Cabinet must consider privacy, cybersecurity, cost, feasibility and other factors. It must be satisfied the category and each element are essential to specified criminal investigations or CSIS functions. The model leaves these judgments open. A ministerial order can extend beyond core providers. Its maximum two-year validity is distinct from the six-month retention ceiling. |
| Did the Senate settle encryption? | The House accepted removing the installation reference and changing the systemic vulnerability definition. It declined amendment 4(a)(ii) on weakening protections. Sections 5(5) and 7(5) address compliance that would introduce a systemic vulnerability or prevent fixing one. Neither a universal ban on new technical requirements nor an inevitable encryption failure follows. Review concrete designs separately. |
| Who checks orders? | Written Intelligence Commissioner approval is required under s. 7(2). The December compromise applies necessity and proportionality to the order as a whole. The provider can trigger technical consultation. Sections 14–15 restrict disclosure with exceptions. Rejection of amendment 3 on reporting does not erase the parliamentary review under clause 48 during the third year after all provisions are in force. |
| When would this matter? | Clauses 40 and 47 separate assent, day 180 for Part 1 except clause 39, and commencement by order for Part 2. Neither assent nor commencement alone establishes a retention period for a particular service. |

Treat business relocation claims and breach predictions as separate evidence questions. The screenshots supplied leads. The rule table draws no conclusions about those claims, Charter compliance or court outcomes.

## What to build next

- **First review.** Have separate English and French readers mark the words supporting each input, exclusion and result. The current pair of encodings has one author. Ask a privacy lawyer and a technical reviewer to challenge the “other metadata” assumption with an example. Publish disagreement beside the case.
- **Next question.** Can an officer use a confirmation demand to obtain a subscriber’s name? Hold the facts constant and switch the requested output from a yes/no relationship to identity details. Show the change of legal route and who decides. This demonstrates why scope matters even when the offence threshold is met.
- **Versioning.** Store Parliament, session, bill, print, clause, affected section, language, source hash, review date and commencement separately. On a new print or message, mark affected results stale, show old and new text, run the existing C-43 style structural checks and replay reviewed scenarios. Show which answers changed. Keep human approval before publishing. Promote into the Library only after verifying the applicable in-force provision. Archive failed bills.
- **Pilot decision.** Give five readers the three examples above. Expand if at least four can explain the ceiling, the exclusion and the remaining unknown without help, then locate the source. Record misunderstandings before adding more bills.

## Reproduce the narrow check

Use Semantica commit `d482057b42dbb55d7c6c1f10c49bc85058613181` with its pinned Lean 4.36.0 toolchain. From this site checkout, set SEMANTICA to that checkout and run

```sh
site=$PWD
(cd "$SEMANTICA/lean/LawLib" && lake build LawLib.Bilingual &&
  lake env lean --run "$site/public/bills/45-1/C22.lean" > "$site/.c22-check.json") &&
  diff -u app/bills/45-1/c-22/results.json .c22-check.json
```

Rows follow the four selector options. Columns are months 1–7. Six of 28 cells pass both filters. The other 22 fail one or both. The negative control deliberately changes the inclusive limit. Agreement only describes these encodings. This retention check uses LawLib.Bilingual. Independent translation review and a live status feed remain open.

## December comparison and audit

The local page now leads with five questions. Reproduce the table with the same Semantica checkout.

```sh
site=$PWD
(cd "$SEMANTICA/lean/LawLib" && lake build LawLib.Deontic.KD &&
  lake env lean --run "$site/public/bills/45-1/Amendments.lean" > "$site/.c22-changes.json") &&
  diff -u app/bills/45-1/c-22/changes.json .c22-changes.json
```

Each pair of inputs is ordered false then true. Columns are Commons, Senate and agreed text. The five events are address included in the form, consultation required, disclosure terms required, annual report required and order blocked by the isolated test. The [Senate message](https://www.ourcommons.ca/DocumentViewer/en/45-1/house/sitting-178/journals) supplies the intermediate version. Both interfaces use the same English-source model. The French labels do not constitute an independent French audit.

For the five structural checks see docs/C22.md in lean-canadian-law. The site distributes the JSON and CSV under public/bills/45-1 and the generated Bills/C22.lean as F5.lean. The separate retention model keeps its original C22.lean filename. Refresh all three audit downloads together after a rerun.

## Operating the experiment

The Bills navigation opens /bills/. The page creates one prompt for ChatGPT or Claude. The reader chooses a bill and optionally supplies a question. The chosen agent builds the guide and reports which checks ran. No AI response is imported, executed or published by the site. Keep the earlier C-22 page accessible for existing links. New bills use the prompt, with no dedicated page or status job. Public GitHub drafts for pilot feedback are separate from formal findings. No issues are submitted automatically.

For C-22, run `npm run bills:check` before local review. The same script runs before `npm run build`. It writes an ignored public/bills/status.json. There is no scheduled monitoring. A changed parliamentary event, assent or unavailable record triggers a notice. Keep the reviewed December 15 snapshot fixed even if the status changes. For assent, compare the Royal Assent print in both languages against the reconstruction, repeat the checks, document the commencement instruments and link the in-force provisions only after checking them. Preserve the old case identifiers. Make a new version for any changed facts or interpretations.

Test status transitions with `node --test scripts/bill-status.test.mjs`. To test sharing, open a copied link in a fresh browser. Case v1-call shows the fictional call, v1-consultation-1 selects a provider request, and v1-retention-2-7 shows both exclusion and duration failures. Only enumerated facts and language belong in these links. In local preview share the copied source summary externally instead of a loopback address.
