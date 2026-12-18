# Student test rerun • 17 December 2026

**11 of 40 guides passed, up from 4.** That is 27.5% versus 10%, a gain of 17.5 percentage points. Seventeen improved and 23 stayed at the same rating. None dropped. The 29 partial or failing guides still need work.

| Original rating | Now pass | Now partial | Now fail |
|---|---:|---:|---:|
| Pass | 4 | 0 | 0 |
| Partial | 3 | 8 | 0 |
| Fail | 4 | 10 | 11 |

## Method

The [original rubric](scorecard.md), 40 semantic IDs in the same order, 31 blocks, English, 390px Chrome viewport and federal snapshot 969a5b08 are unchanged. I assessed whether a student could identify the question, work with the information supplied and restate the consequence within scope. A warning alone did not earn a pass.

This is a repeat assessment by the assistant who changed the generator. It is neither blind nor an independent student study. Some vocabulary changes were informed by the sample. The scores do not establish how other guides will perform. Previously edited examples are still included.

[Before transcripts](evidence.json) · [After transcripts](after.json) · [Browser rerun script](../../scripts/retest-student.py) · [Full catalogue flags](after-queue.csv)

The browser exercised the new teaching controls and repeated the example and all-No paths for 28 guides. Two earlier interactive tests were deliberately paused, CC-215-3 and CC-273-3. The other ten were readings, including CC-220-b, which now explains missing context. No sampled page overflowed horizontally. Automated tests covered 16,614 combinations including the paused tables, plus one-unknown variants.

## Across the catalogue

| Primary experience | Guides |
|---|---:|
| Compare two cases differing by one verified input | 961 |
| Reveal the starting condition | 753 |
| Guided fact questions | 436 |
| Reading guide | 381 |
| Explain missing or ambiguous context | 18 |
| Term comparison or alternative choices | 13 |

The generator uses legal function, actor, provision, wording and table shape. For example, a duty can have a single trigger or several conditions. Of 18 limited guides, six have Boolean results withheld and twelve are readings. Percentage examples illustrate arithmetic without claiming a verified calculator.

## Next priorities

1. Resolve dependencies before asking students to apply them. CC-445.2-3 needs the exception descriptions. CC-726.22-ENDORSE needs commencement evidence.
2. Replace short legal flags with reviewed descriptions of people, dates and actions. The updated scan flags 560 guides with short facts. Flags are leads, not failing grades. Definitions changed to catch repeated templates and short facts inside longer prompts, so raw flag totals are not comparable with the previous audit.
3. Test a fresh sample with students. Ask them to classify a new example and explain what the result does not establish. Keep independent contributor review.

## Matched assessments

| Rule | Before | After | Reason |
|---|---|---|---|
| [CC-222-2](http://localhost:3137/library/?block=cc-homicide-causation&rule=CC-222-2#meaning-guide) | Fail | Partial | The student can distinguish agreement from blameworthiness. Why two classifications exist still needs a story. |
| [CC-20](http://localhost:3137/library/?block=cc-foundations-general&rule=CC-20#meaning-guide) | Fail | Partial | Three complete facts and a visible change replace “Listed instrument.” The opening document list still assumes legal vocabulary. |
| [CC-2-IND](http://localhost:3137/library/?block=pilot-cc&rule=CC-2-IND#meaning-guide) | Fail | Partial | Information and count get definitions. The student still needs help recognizing the other documents. |
| [OASP-2-ALLOWANCE](http://localhost:3137/library/?block=oas-pension-eligibility-amount&rule=OASP-2-ALLOWANCE#meaning-guide) | Fail | Pass | The two letters show why the source of a payment matters. The student can identify the term without deciding eligibility. |
| [OASP-2-APPLICANT](http://localhost:3137/library/?block=oas-pension-eligibility-amount&rule=OASP-2-APPLICANT#meaning-guide) | Fail | Pass | Three alternative routes are unpacked. A student can explain why an application may not be required. |
| [OASP-2-BENEFIT](http://localhost:3137/library/?block=oas-pension-eligibility-amount&rule=OASP-2-BENEFIT#meaning-guide) | Partial | Pass | The short sorting task tests whether one listed payment counts. It expressly distinguishes the term from entitlement. |
| [OASP-2-SUPPLEMENT](http://localhost:3137/library/?block=oas-pension-eligibility-amount&rule=OASP-2-SUPPLEMENT#meaning-guide) | Fail | Pass | The letters illustrate the difference between a payment under this Act and a private supplement. This passes for identification only. |
| [CWB-D-ESPOUSE](http://localhost:3137/library/?block=ita-cwb&rule=CWB-D-ESPOUSE#meaning-guide) | Fail | Partial | The questions now name Canada and the tax year. The separate ineligibility test remains unavailable. |
| [CC-715-44-RJP](http://localhost:3137/library/?block=cc-alternative-measures-a&rule=CC-715-44-RJP#meaning-guide) | Fail | Partial | Students can compare direct communication and a go-between. The participant list and purpose still need a concrete example. |
| [CC-715.59-1](http://localhost:3137/library/?block=cc-alternative-measures-b&rule=CC-715.59-1#meaning-guide) | Partial | Partial | The exercise points to the purpose of collection and distinguishes permission from a duty. The three purposes are hard to scan. |
| [CC-445.2-3](http://localhost:3137/library/?block=cc-animal-offences-orders&rule=CC-445.2-3#meaning-guide) | Fail | Fail | Explaining cetaceans helps, but students still have to look up which exceptions apply. |
| [CC-689-1-a](http://localhost:3137/library/?block=cc-appeals-indictable-powers&rule=CC-689-1-a#meaning-guide) | Fail | Fail | The timing heading helps. Too many order types and an appeal waiver still have to be resolved at once. |
| [CC-692-3-B](http://localhost:3137/library/?block=cc-appeals-supreme-court&rule=CC-692-3-B#meaning-guide) | Fail | Partial | Granting leave is explained and the starting condition can be revealed. Recognizing a question of law remains difficult. |
| [CC-701-2](http://localhost:3137/library/?block=cc-attendance-process-a&rule=CC-701-2#meaning-guide) | Partial | Partial | Personal delivery and the witness order are clearer. The student still has to identify a paragraph-specific subpoena. |
| [CC-742.4-1](http://localhost:3137/library/?block=cc-conditional-sentence-modification-transfer&rule=CC-742.4-1#meaning-guide) | Fail | Pass | The lesson identifies who sends the notice, why, what goes into it and who receives it. It separates duty from completion. |
| [CC-215-3](http://localhost:3137/library/?block=cc-duties-negligence&rule=CC-215-3#meaning-guide) | Fail | Partial | The possible five-year deadline is no longer offered as a fact. The paused check explains the danger but not the prosecution routes. |
| [CC-319-3.1-a](http://localhost:3137/library/?block=cc-hate-conversion-therapy&rule=CC-319-3.1-a#meaning-guide) | Partial | Partial | The exception and truth condition are now identifiable. The offence behind the section number is still missing. |
| [CC-672.121-b-i](http://localhost:3137/library/?block=cc-mental-disorder-assessment-orders&rule=CC-672.121-b-i#meaning-guide) | Fail | Fail | The glossary helps, but the opening phrase about a disposition-purpose assessment is still opaque. |
| [CC-672.93-2-NOTICE](http://localhost:3137/library/?block=cc-mental-disorder-enforcement&rule=CC-672.93-2-NOTICE#meaning-guide) | Fail | Fail | The student still has to know what order subsection (2) describes. The actor label adds little. |
| [CC-672.86-3-b](http://localhost:3137/library/?block=cc-mental-disorder-interprovincial-transfers&rule=CC-672.86-3-b#meaning-guide) | Fail | Fail | The Board is identified but the attendance route is not explained. |
| [CC-430-4-b](http://localhost:3137/library/?block=cc-mischief-general&rule=CC-430-4-b#meaning-guide) | Fail | Fail | The difference between route and sentence is signposted, but the property classification remains unexplained. |
| [CC-278.35-1](http://localhost:3137/library/?block=cc-records-admissibility&rule=CC-278.35-1#meaning-guide) | Fail | Partial | The example now describes a joint request and distinguishes permission. The purpose of the hearing remains technical. |
| [CC-715-37-6](http://localhost:3137/library/?block=cc-remediation-agreements-approval&rule=CC-715-37-6#meaning-guide) | Partial | Partial | The court is now named. A student still has to decide fairness and proportionality without facts. |
| [CC-732.2-5-D](http://localhost:3137/library/?block=cc-sentencing-dispositions-probation-administration&rule=CC-732.2-5-D#meaning-guide) | Fail | Fail | The comparison cannot resolve the three outside clauses or translation reservations. |
| [CC-737-2-a](http://localhost:3137/library/?block=cc-sentencing-dispositions-surcharges&rule=CC-737-2-a#meaning-guide) | Partial | Pass | The $100 illustration makes the percentage usable and explains why the check cannot determine the amount owed. |
| [CC-726.22-ENDORSE](http://localhost:3137/library/?block=cc-sentencing-procedure-hearing&rule=CC-726.22-ENDORSE#meaning-guide) | Fail | Fail | The reader still must supply a commencement finding. The key action remains technical. |
| [CC-273-3](http://localhost:3137/library/?block=cc-sexual-offences&rule=CC-273-3#meaning-guide) | Fail | Fail | A warning is safer than asking for the conclusion. The student still cannot explain the time boundary. |
| [CC-333_1-3](http://localhost:3137/library/?block=cc-theft-robbery&rule=CC-333_1-3#meaning-guide) | Partial | Pass | A student can identify theft and violence, and distinguish the sentence ceiling from a prediction. |
| [OASP-7-3](http://localhost:3137/library/?block=oas-pension-eligibility-amount&rule=OASP-7-3#meaning-guide) | Pass | Pass | The existing quarterly comparison and payment limitation remain clear. |
| [CWB-D-ROI](http://localhost:3137/library/?block=ita-cwb&rule=CWB-D-ROI#meaning-guide) | Fail | Fail | The reference list does not explain the excluded types of return. |
| [CC-291-2](http://localhost:3137/library/?block=cc-conjugal-marriage&rule=CC-291-2#meaning-guide) | Partial | Partial | The certificate is concrete but the signature language is still formal. |
| [CC-241.2-3.1-d](http://localhost:3137/library/?block=cc-maid-suicide-organs&rule=CC-241.2-3.1-d#meaning-guide) | Partial | Partial | The withdrawal point is visible. The applicability threshold is still unexplained. |
| [CC-776-a](http://localhost:3137/library/?block=cc-extraordinary-remedies-entry&rule=CC-776-a#meaning-guide) | Fail | Partial | The definition of certiorari gives a way in. It still needs a distinction between this review and an appeal. |
| [CC-7-1](http://localhost:3137/library/?block=cc-extraterritorial-jurisdiction&rule=CC-7-1#meaning-guide) | Partial | Partial | The flight example retains its two paths but still requires a legal classification. |
| [CC-278.3-3](http://localhost:3137/library/?block=cc-records-admissibility&rule=CC-278.3-3#meaning-guide) | Pass | Pass | Both documents and recipients are clear. The distinction between delivery and admissibility survives. |
| [CLC-230-3](http://localhost:3137/library/?block=clc-termination&rule=CLC-230-3#meaning-guide) | Fail | Fail | The reader still cannot identify the missing exception. |
| [CC-19](http://localhost:3137/library/?block=pilot-cc&rule=CC-19#meaning-guide) | Pass | Pass | The narrow lesson about ignorance remains clear. |
| [CC-222-1](http://localhost:3137/library/?block=cc-homicide-causation&rule=CC-222-1#meaning-guide) | Pass | Pass | The causal definition remains understandable without assigning guilt. |
| [CC-220-b](http://localhost:3137/library/?block=cc-duties-negligence&rule=CC-220-b#meaning-guide) | Fail | Partial | The missing parent clause is now identified and the penalty is withheld. This prevents a misleading takeaway but does not complete the lesson. |
| [CC-231-2](http://localhost:3137/library/?block=cc-murder-manslaughter&rule=CC-231-2#meaning-guide) | Partial | Partial | The student still needs to know what makes conduct planned and deliberate. |
