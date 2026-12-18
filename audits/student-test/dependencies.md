# Can a reader understand the rule without leaving the page?

**14 of 40 passes (35%)**, up from [11 of 40](rerun.md) (27.5%). Three more passes, a gain of 7.5 percentage points. Six guides still fail and 20 are partial. Seven improved and none dropped. The [original baseline](scorecard.md) had four passes.

I used the same rubric for a member of the public with no legal training. Can someone identify the question, work with the supplied information and explain the consequence and its limits? A warning or an extra citation alone earns no credit. This is my own walkthrough of the changes I made. The sample informed the design. These scores cannot establish public comprehension or legal accuracy.

The [browser run](dependencies.json) used the same 40 IDs in order, 31 blocks, English, Chrome at 390 pixels and snapshot 969a5b08. [Run it again](../../scripts/retest-student.py) with the preview on port 3137. It opens the disclosures, changes examples, tries all No where available and measures horizontal overflow. [Previous transcripts](after.json) are preserved. The browser inspected 150 related entries across 31 guides, exercised both answer paths on 28 guides and found no horizontal overflow. Contributor sign-off is separate.

## What changed

- Definitions, exceptions, parent provisions and related clauses now appear alongside the explanation. An expandable section provides source links. The generator follows up to two levels and displays up to 12 entries. References can be absent, ambiguous, or too numerous. A guide with no gap warning may still be incomplete.
- The source links and number matching use the available rule records. A supporting provision need not have its own verified calculation. The example still evaluates the original inputs alone. Changing the context invalidates the contributor review.
- Across 2,562 guides, 2,041 have context, 1,238 include a second level, and 845 have a gap or truncation notice. These groups overlap. The counts describe coverage of the feature, not how many guides pass.
- The next priority is to replace requests for legal judgments with observable facts, especially for dates and missing regulations. Where an outside source is necessary, explain which document supplies the answer. Long passages need reviewed summaries and explicit scope limits.

## Matched review

| Guide | Prior | Now | What a reader can do or still needs |
|---|---|---|---|
| [CC-222-2](http://localhost:3137/library/?block=cc-homicide-causation&rule=CC-222-2#meaning-guide) | Partial | Partial | The definition explains what homicide means. The comparison still asks the reader to supply a legal classification. |
| [CC-20](http://localhost:3137/library/?block=cc-foundations-general&rule=CC-20#meaning-guide) | Partial | Partial | The holiday scenario is clear. Several names of court documents still need translation. |
| [CC-2-IND](http://localhost:3137/library/?block=pilot-cc&rule=CC-2-IND#meaning-guide) | Partial | Partial | Information and count are explained. Recognizing each kind of document remains hard. |
| [OASP-2-ALLOWANCE](http://localhost:3137/library/?block=oas-pension-eligibility-amount&rule=OASP-2-ALLOWANCE#meaning-guide) | Pass | Pass | The two letters now show directly why the source of the payment matters. Eligibility is explicitly separate. |
| [OASP-2-APPLICANT](http://localhost:3137/library/?block=oas-pension-eligibility-amount&rule=OASP-2-APPLICANT#meaning-guide) | Pass | Pass | The three routes are stated together and the linked benefit and application terms are available. |
| [OASP-2-BENEFIT](http://localhost:3137/library/?block=oas-pension-eligibility-amount&rule=OASP-2-BENEFIT#meaning-guide) | Pass | Pass | A reader sees that any one payment can count and can inspect each payment in place. |
| [OASP-2-SUPPLEMENT](http://localhost:3137/library/?block=oas-pension-eligibility-amount&rule=OASP-2-SUPPLEMENT#meaning-guide) | Pass | Pass | The example distinguishes the monthly supplement from an employer payment without requiring a guess. |
| [CWB-D-ESPOUSE](http://localhost:3137/library/?block=ita-cwb&rule=CWB-D-ESPOUSE#meaning-guide) | Partial | Partial | The ineligibility and cohabitation definitions are available. The first still refers to tax categories a reader may not recognize. |
| [CC-715-44-RJP](http://localhost:3137/library/?block=cc-alternative-measures-a&rule=CC-715-44-RJP#meaning-guide) | Partial | Partial | The victim definition helps. The process and its participants still need a concrete illustration. |
| [CC-715.59-1](http://localhost:3137/library/?block=cc-alternative-measures-b&rule=CC-715.59-1#meaning-guide) | Partial | Partial | The additional definition helps with alternative measures. The three purposes are still buried in a long sentence. |
| [CC-445.2-3](http://localhost:3137/library/?block=cc-animal-offences-orders&rule=CC-445.2-3#meaning-guide) | Fail | Partial | All three exceptions are visible. The care exception still describes an unresolved boundary in technical language. |
| [CC-689-1-a](http://localhost:3137/library/?block=cc-appeals-indictable-powers&rule=CC-689-1-a#meaning-guide) | Fail | Fail | Some order types are available. The remaining citation and the timing of the appeal still prevent a clear answer. |
| [CC-692-3-B](http://localhost:3137/library/?block=cc-appeals-supreme-court&rule=CC-692-3-B#meaning-guide) | Partial | Partial | The related appeal rule adds context. Identifying a question of law remains hard. |
| [CC-701-2](http://localhost:3137/library/?block=cc-attendance-process-a&rule=CC-701-2#meaning-guide) | Partial | Partial | The relevant branch is now on the page. A reader must still unpack a lengthy court and witness provision. |
| [CC-742.4-1](http://localhost:3137/library/?block=cc-conditional-sentence-modification-transfer&rule=CC-742.4-1#meaning-guide) | Pass | Pass | The notice, recipients and reasons are clear. The roles can be checked here. |
| [CC-215-3](http://localhost:3137/library/?block=cc-duties-negligence&rule=CC-215-3#meaning-guide) | Partial | Partial | The offence is clearer. The ambiguous penalty input still prevents a safe comparison. |
| [CC-319-3.1-a](http://localhost:3137/library/?block=cc-hate-conversion-therapy&rule=CC-319-3.1-a#meaning-guide) | Partial | Pass | The underlying offence is named alongside the defence. The reader can explain what establishing truth changes and why failure alone settles nothing. |
| [CC-672.121-b-i](http://localhost:3137/library/?block=cc-mental-disorder-assessment-orders&rule=CC-672.121-b-i#meaning-guide) | Fail | Partial | The surrounding purpose and assessment conditions can be found. The opening still assumes the reader understands a disposition. |
| [CC-672.93-2-NOTICE](http://localhost:3137/library/?block=cc-mental-disorder-enforcement&rule=CC-672.93-2-NOTICE#meaning-guide) | Fail | Pass | The reader can identify the order, who needs notice and when. A definition explains disposition. |
| [CC-672.86-3-b](http://localhost:3137/library/?block=cc-mental-disorder-interprovincial-transfers&rule=CC-672.86-3-b#meaning-guide) | Fail | Partial | The two routes and transfer conditions are present. The route label and provincial consent still need explanation. |
| [CC-430-4-b](http://localhost:3137/library/?block=cc-mischief-general&rule=CC-430-4-b#meaning-guide) | Fail | Partial | The threshold and a will example clarify the property. The heading asks about a penalty while the text describes a prosecution route. The related penalty could be mistaken for the answer. |
| [CC-278.35-1](http://localhost:3137/library/?block=cc-records-admissibility&rule=CC-278.35-1#meaning-guide) | Partial | Partial | The extra provisions show what the hearing concerns. Admissibility still depends on technical criteria. |
| [CC-715-37-6](http://localhost:3137/library/?block=cc-remediation-agreements-approval&rule=CC-715-37-6#meaning-guide) | Partial | Partial | The agreement and parties are defined. Deciding fairness still calls for a judgment the example cannot supply. |
| [CC-732.2-5-D](http://localhost:3137/library/?block=cc-sentencing-dispositions-probation-administration&rule=CC-732.2-5-D#meaning-guide) | Fail | Fail | The earlier order is clearer but the other referenced conditions and language issues remain unresolved. |
| [CC-737-2-a](http://localhost:3137/library/?block=cc-sentencing-dispositions-surcharges&rule=CC-737-2-a#meaning-guide) | Pass | Pass | The dollar example remains useful and the limits of the arithmetic are clear. |
| [CC-726.22-ENDORSE](http://localhost:3137/library/?block=cc-sentencing-procedure-hearing&rule=CC-726.22-ENDORSE#meaning-guide) | Fail | Fail | The included offence can be inspected. The reader is still asked to know when the provision came into force. |
| [CC-273-3](http://localhost:3137/library/?block=cc-sexual-offences&rule=CC-273-3#meaning-guide) | Fail | Fail | The added penalty branch does not resolve the time boundary. The check remains paused. |
| [CC-333_1-3](http://localhost:3137/library/?block=cc-theft-robbery&rule=CC-333_1-3#meaning-guide) | Pass | Pass | The violence and theft conditions remain clear. A maximum is distinguished from an actual sentence. |
| [OASP-7-3](http://localhost:3137/library/?block=oas-pension-eligibility-amount&rule=OASP-7-3#meaning-guide) | Pass | Pass | The quarterly comparison is clear and the payment terms are available for reference. |
| [CWB-D-ROI](http://localhost:3137/library/?block=ita-cwb&rule=CWB-D-ROI#meaning-guide) | Fail | Fail | The missing references are identified. Readers still cannot distinguish the excluded returns. |
| [CC-291-2](http://localhost:3137/library/?block=cc-conjugal-marriage&rule=CC-291-2#meaning-guide) | Partial | Partial | The linked offence gives context but the certificate and signature language remains formal. |
| [CC-241.2-3.1-d](http://localhost:3137/library/?block=cc-maid-suicide-organs&rule=CC-241.2-3.1-d#meaning-guide) | Partial | Partial | The roles are defined. The applicability threshold is still unexplained. |
| [CC-776-a](http://localhost:3137/library/?block=cc-extraordinary-remedies-entry&rule=CC-776-a#meaning-guide) | Partial | Partial | The review procedure has a short explanation. Its relationship to an appeal needs a concrete distinction. |
| [CC-7-1](http://localhost:3137/library/?block=cc-extraterritorial-jurisdiction&rule=CC-7-1#meaning-guide) | Partial | Partial | The flight definition helps. Classifying the underlying offence still requires outside knowledge. |
| [CC-278.3-3](http://localhost:3137/library/?block=cc-records-admissibility&rule=CC-278.3-3#meaning-guide) | Pass | Pass | The reader can identify both delivery steps and distinguish them from permission to use the records. |
| [CLC-230-3](http://localhost:3137/library/?block=clc-termination&rule=CLC-230-3#meaning-guide) | Fail | Fail | The guide flags the missing regulation. Readers still cannot identify which layoffs it covers. |
| [CC-19](http://localhost:3137/library/?block=pilot-cc&rule=CC-19#meaning-guide) | Pass | Pass | The narrow point about ignorance remains clear. |
| [CC-222-1](http://localhost:3137/library/?block=cc-homicide-causation&rule=CC-222-1#meaning-guide) | Pass | Pass | The definition connects cause and death without assigning guilt. |
| [CC-220-b](http://localhost:3137/library/?block=cc-duties-negligence&rule=CC-220-b#meaning-guide) | Partial | Pass | The parent offence and firearm alternative explain the residual case. The text distinguishes a possible penalty from an actual sentence. |
| [CC-231-2](http://localhost:3137/library/?block=cc-murder-manslaughter&rule=CC-231-2#meaning-guide) | Partial | Partial | The related murder provisions add context but do not clarify planned and deliberate. |
