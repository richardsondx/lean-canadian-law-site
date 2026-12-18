# Can people use the guide without looking up the rule?

| Sample | Before | After | Partial after | Fail after |
|---|---:|---:|---:|---:|
| 40 previously reviewed guides | 21 passes (52.5%) | 34 passes (85%) | 6 | 0 |
| 40 previously unseen guides | 11 passes (27.5%) | 11 passes (27.5%) | 18 | 11 |

**The improvement on known cases did not carry over to the new sample.** Thirteen known guides passed for the first time. All six earlier failures improved. No fresh guide crossed a rating boundary. The original group informed the work, so its score overstates how much the entire library improved.

## Method and limits

I used the [original rubric](scorecard.md). Could a reader without legal training identify the issue, work with the information on screen and explain the consequence and limits? I counted a clear reading as useful even when an ambiguous calculation remained paused. A warning alone did not earn a pass. I wrote the generator and scored the guides. This was neither a blind human study nor a certification of legal accuracy. Neither rate estimates all guides.

Before editing, I saved the prior guide output from commit 3ec0a8f for a [deterministically sampled set](../../scripts/sample-guides.mjs). It excludes the 40 familiar rules, prioritizes distinct blocks and deliberately includes 30 CC, three OASP, three CWB, three APB and one CLC rule. This overrepresents smaller groups. I assessed the old generated content alongside the new browser output. The prior fresh sample was not separately run in a browser. I corrected a spurious hint triggered by the name Court of Appeal and rechecked the affected page. The rating stayed partial.

The [Chrome run](../../scripts/retest-student.py) used the same 390-pixel viewport and snapshot 969a5b08. It checked the selected binding after history navigation, expanded 292 related entries, tried example and all-No paths on 60 guides, and found no horizontal overflow. Eighteen were readings and two checks remained paused. All 16,614 existing complete input combinations passed. The original IDs, answer tables and labels were unchanged.

## What to change next

The generator can reuse conditions from related provisions in 849 guides. It provides guidance on individual questions in 488 guides. The extra explanations grounded in specific legal vocabulary appeared on 28 guides and none of the fresh 40. The seven fresh guides with hints still had the same core tasks. More conditions can even distract when the link is another branch of a provision.

1. Add a short public description of each input and its evidence to the source. A number like “Subsection 722 6” cannot be resolved safely by punctuation alone.
2. Distinguish the parent offence from another penalty at the same citation. Show a gap when only a neighbouring route is available.
3. Give formulas named quantities and worked examples checked against the calculation. Keep them separate from yes/no eligibility.
4. Keep a new unseen sample for the next iteration. Use independent readers before releasing the explanations.


## Original sample

[Previous evidence](public.json) · [Browser transcripts](reader.json)

| Rule | Before | After | Reason |
|---|---|---|---|
| [CC-222-2](http://localhost:3137/library/?block=cc-homicide-causation&rule=CC-222-2#meaning-guide) | Pass | Pass | A concrete decision and conflicting label illustrate the distinction between causing death and a finding of blameworthiness. |
| [CC-20](http://localhost:3137/library/?block=cc-foundations-general&rule=CC-20#meaning-guide) | Pass | Pass | A reader can answer the holiday question for an authorized warrant. The example specifies both assumptions and preserves the limit. |
| [CC-2-IND](http://localhost:3137/library/?block=pilot-cc&rule=CC-2-IND#meaning-guide) | Partial | Pass | A charge inside an information is now a concrete example. The reply and plea are explained. |
| [OASP-2-ALLOWANCE](http://localhost:3137/library/?block=oas-pension-eligibility-amount&rule=OASP-2-ALLOWANCE#meaning-guide) | Pass | Pass | The two letters now show directly why the source of the payment matters. Eligibility is explicitly separate. |
| [OASP-2-APPLICANT](http://localhost:3137/library/?block=oas-pension-eligibility-amount&rule=OASP-2-APPLICANT#meaning-guide) | Pass | Pass | The three routes are stated together and the linked benefit and application terms are available. |
| [OASP-2-BENEFIT](http://localhost:3137/library/?block=oas-pension-eligibility-amount&rule=OASP-2-BENEFIT#meaning-guide) | Pass | Pass | A reader sees that any one payment can count and can inspect each payment in place. |
| [OASP-2-SUPPLEMENT](http://localhost:3137/library/?block=oas-pension-eligibility-amount&rule=OASP-2-SUPPLEMENT#meaning-guide) | Pass | Pass | The example distinguishes the monthly supplement from an employer payment without requiring a guess. |
| [CWB-D-ESPOUSE](http://localhost:3137/library/?block=ita-cwb&rule=CWB-D-ESPOUSE#meaning-guide) | Partial | Partial | The school and custody tests are clearer. Confirming a foreign-government exemption and eligible dependant can still require outside help. |
| [CC-715-44-RJP](http://localhost:3137/library/?block=cc-alternative-measures-a&rule=CC-715-44-RJP#meaning-guide) | Pass | Pass | The facilitator scenario explains indirect contact, who participates and the goal. The grouping shows that direct contact is optional. |
| [CC-715.59-1](http://localhost:3137/library/?block=cc-alternative-measures-b&rule=CC-715.59-1#meaning-guide) | Pass | Pass | The reader can distinguish three ways information was obtained and explain why investigation alone can matter. Keeping and sharing are separated. |
| [CC-445.2-3](http://localhost:3137/library/?block=cc-animal-offences-orders&rule=CC-445.2-3#meaning-guide) | Partial | Pass | The three alternatives now identify the date, care purpose and licence. The disputed care boundary is explicit. |
| [CC-689-1-a](http://localhost:3137/library/?block=cc-appeals-indictable-powers&rule=CC-689-1-a#meaning-guide) | Fail | Partial | The order and deadline are named but the reader still has to identify which forfeiture orders qualify. |
| [CC-692-3-B](http://localhost:3137/library/?block=cc-appeals-supreme-court&rule=CC-692-3-B#meaning-guide) | Partial | Pass | The two appeal routes, permission requirement and example of a legal question are together. |
| [CC-701-2](http://localhost:3137/library/?block=cc-attendance-process-a&rule=CC-701-2#meaning-guide) | Partial | Partial | The witness location and issuing court are clear. Identifying the kind of proceeding still takes legal knowledge. |
| [CC-742.4-1](http://localhost:3137/library/?block=cc-conditional-sentence-modification-transfer&rule=CC-742.4-1#meaning-guide) | Pass | Pass | The notice, recipients and reasons are clear. The roles can be checked here. |
| [CC-215-3](http://localhost:3137/library/?block=cc-duties-negligence&rule=CC-215-3#meaning-guide) | Partial | Pass | The five-year ceiling is distinguished from a deadline and the summary route is separate. The ambiguous interactive check stays paused. |
| [CC-319-3.1-a](http://localhost:3137/library/?block=cc-hate-conversion-therapy&rule=CC-319-3.1-a#meaning-guide) | Pass | Pass | The underlying offence is named alongside the defence. The reader can explain what establishing truth changes and why failure alone settles nothing. |
| [CC-672.121-b-i](http://localhost:3137/library/?block=cc-mental-disorder-assessment-orders&rule=CC-672.121-b-i#meaning-guide) | Partial | Pass | The missing report, reason evidence is needed and Board’s choice are clear. |
| [CC-672.93-2-NOTICE](http://localhost:3137/library/?block=cc-mental-disorder-enforcement&rule=CC-672.93-2-NOTICE#meaning-guide) | Pass | Pass | The reader can identify the order, who needs notice and when. A definition explains disposition. |
| [CC-672.86-3-b](http://localhost:3137/library/?block=cc-mental-disorder-interprovincial-transfers&rule=CC-672.86-3-b#meaning-guide) | Partial | Pass | The guide identifies the recommendation, both provincial consents and what to find in the attendance order. |
| [CC-430-4-b](http://localhost:3137/library/?block=cc-mischief-general&rule=CC-430-4-b#meaning-guide) | Pass | Pass | The guide now identifies a court procedure. The threshold and will example clarify the property category and the outcome avoids predicting punishment. |
| [CC-278.35-1](http://localhost:3137/library/?block=cc-records-admissibility&rule=CC-278.35-1#meaning-guide) | Pass | Pass | The guide explains who requests what together, the hearing they seek to skip and who decides on evidence. |
| [CC-715-37-6](http://localhost:3137/library/?block=cc-remediation-agreements-approval&rule=CC-715-37-6#meaning-guide) | Partial | Pass | The example separates the judge’s public-interest and fairness findings from agreement between the parties. |
| [CC-732.2-5-D](http://localhost:3137/library/?block=cc-sentencing-dispositions-probation-administration&rule=CC-732.2-5-D#meaning-guide) | Fail | Partial | The three routes are present. The actual prompt still refers to bilingual reservations and a list of numbered paragraphs. |
| [CC-737-2-a](http://localhost:3137/library/?block=cc-sentencing-dispositions-surcharges&rule=CC-737-2-a#meaning-guide) | Pass | Pass | The dollar example remains useful and the limits of the arithmetic are clear. |
| [CC-726.22-ENDORSE](http://localhost:3137/library/?block=cc-sentencing-procedure-hearing&rule=CC-726.22-ENDORSE#meaning-guide) | Fail | Partial | The guide explains the charge document and start date but still asks whether the coordinated provision was in force. |
| [CC-273-3](http://localhost:3137/library/?block=cc-sexual-offences&rule=CC-273-3#meaning-guide) | Fail | Pass | The worked subtraction explains the timing and the two language versions at exactly ten years. The disputed check stays paused. |
| [CC-333_1-3](http://localhost:3137/library/?block=cc-theft-robbery&rule=CC-333_1-3#meaning-guide) | Pass | Pass | The violence and theft conditions remain clear. A maximum is distinguished from an actual sentence. |
| [OASP-7-3](http://localhost:3137/library/?block=oas-pension-eligibility-amount&rule=OASP-7-3#meaning-guide) | Pass | Pass | The quarterly comparison is clear and the payment terms are available for reference. |
| [CWB-D-ROI](http://localhost:3137/library/?block=ita-cwb&rule=CWB-D-ROI#meaning-guide) | Fail | Pass | The filing references are mapped to recognizable types of separate returns. The explanation is limited to this benefit. |
| [CC-291-2](http://localhost:3137/library/?block=cc-conjugal-marriage&rule=CC-291-2#meaning-guide) | Pass | Pass | The certificate’s evidentiary purpose, signature and signer’s role are separated. The reader can explain the limited effect. |
| [CC-241.2-3.1-d](http://localhost:3137/library/?block=cc-maid-suicide-organs&rule=CC-241.2-3.1-d#meaning-guide) | Partial | Pass | The guide identifies whose assessment matters and explains the withdrawal safeguard without making a medical assessment. |
| [CC-776-a](http://localhost:3137/library/?block=cc-extraordinary-remedies-entry&rule=CC-776-a#meaning-guide) | Partial | Pass | An unfinished appeal and the narrower review are distinguished. |
| [CC-7-1](http://localhost:3137/library/?block=cc-extraterritorial-jurisdiction&rule=CC-7-1#meaning-guide) | Partial | Partial | The flight example is clear. Determining Canadian classification for conduct outside Canada still takes legal judgment. |
| [CC-278.3-3](http://localhost:3137/library/?block=cc-records-admissibility&rule=CC-278.3-3#meaning-guide) | Pass | Pass | The reader can identify both delivery steps and distinguish them from permission to use the records. |
| [CLC-230-3](http://localhost:3137/library/?block=clc-termination&rule=CLC-230-3#meaning-guide) | Fail | Pass | A reader can check a short layoff and identify documents for longer exceptions, without assuming an independent termination disappears. |
| [CC-19](http://localhost:3137/library/?block=pilot-cc&rule=CC-19#meaning-guide) | Pass | Pass | The narrow point about ignorance remains clear. |
| [CC-222-1](http://localhost:3137/library/?block=cc-homicide-causation&rule=CC-222-1#meaning-guide) | Pass | Pass | The definition connects cause and death without assigning guilt. |
| [CC-220-b](http://localhost:3137/library/?block=cc-duties-negligence&rule=CC-220-b#meaning-guide) | Pass | Pass | The parent offence and firearm alternative explain the residual case. The text distinguishes a possible penalty from an actual sentence. |
| [CC-231-2](http://localhost:3137/library/?block=cc-murder-manslaughter&rule=CC-231-2#meaning-guide) | Partial | Pass | Planning and reflection are distinguished from intent, with an explicit limit on what the court decides. |

## Fresh sample

[Previous evidence](holdout-before.json) · [Browser transcripts](holdout.json)

| Rule | Before | After | Reason |
|---|---|---|---|
| [CC-719-3B](http://localhost:3137/library/?block=cc-sentencing-procedure-commencement&rule=CC-719-3B#meaning-guide) | Pass | Pass | The daily ceiling is distinct from the credit actually awarded. |
| [CC-SCH-XXV-ON-SUPERIOR](http://localhost:3137/library/?block=cc-undertakings-continuity&rule=CC-SCH-XXV-ON-SUPERIOR#meaning-guide) | Partial | Partial | The court and registrar are named but the document types remain unclear. |
| [CC-443-1-INDICTABLE](http://localhost:3137/library/?block=cc-maritime-property-boundaries&rule=CC-443-1-INDICTABLE#meaning-guide) | Partial | Partial | The maximum is clear. The link describes another prosecution route without identifying the offence. |
| [CC-364-2](http://localhost:3137/library/?block=cc-false-pretences&rule=CC-364-2#meaning-guide) | Fail | Fail | The reader still has to decode a long list of circumstances to apply the evidence rule. |
| [CC-445.1-1-c-DIRECT](http://localhost:3137/library/?block=cc-animal-offences-orders&rule=CC-445.1-1-c-DIRECT#meaning-guide) | Fail | Fail | The linked provision describes an owner’s responsibility instead of identifying the substance. |
| [CC-278.16-5](http://localhost:3137/library/?block=cc-records-production&rule=CC-278.16-5#meaning-guide) | Pass | Pass | The copy, recipient and judicial exception are identifiable. |
| [CC-689-1-b](http://localhost:3137/library/?block=cc-appeals-indictable-powers&rule=CC-689-1-b#meaning-guide) | Partial | Partial | The end of the suspension is recoverable but the list of orders is technical. |
| [CC-319-3.1-d](http://localhost:3137/library/?block=cc-hate-conversion-therapy&rule=CC-319-3.1-d#meaning-guide) | Partial | Partial | The intent and underlying offence are available. Good faith still needs an example. |
| [CC-672.501-9](http://localhost:3137/library/?block=cc-mental-disorder-publication-orders&rule=CC-672.501-9#meaning-guide) | Partial | Partial | The Board’s discretion is clear but the underlying order is difficult to recognize. |
| [CC-241.2-2](http://localhost:3137/library/?block=cc-maid-suicide-organs&rule=CC-241.2-2#meaning-guide) | Partial | Partial | The medical criteria are dense and the qualification about mental illness is easy to miss. |
| [CC-236-2](http://localhost:3137/library/?block=cc-murder-manslaughter&rule=CC-236-2#meaning-guide) | Partial | Partial | The duty to consider a sentence is present but the qualifying relationships are complex. |
| [CC-737.1-2](http://localhost:3137/library/?block=cc-sentencing-dispositions-surcharges&rule=CC-737.1-2#meaning-guide) | Partial | Partial | The timing is recoverable but the court’s duty and the loss requirement are buried. |
| [CC-273.1-1.1](http://localhost:3137/library/?block=cc-sexual-offences&rule=CC-273.1-1.1#meaning-guide) | Pass | Pass | The opening explains when consent must exist despite an awkward prompt. |
| [CC-431.2-1-PUBLIC-USE](http://localhost:3137/library/?block=cc-part-xi-protected-premises-recording&rule=CC-431.2-1-PUBLIC-USE#meaning-guide) | Pass | Pass | Even occasional access is identifiable in the definition. |
| [CC-715-47-2](http://localhost:3137/library/?block=cc-alternative-measures-a&rule=CC-715-47-2#meaning-guide) | Partial | Partial | The conclusion is clear but the prompts are shorthand. |
| [CC-327-2-FORFEIT](http://localhost:3137/library/?block=cc-special-theft-rules&rule=CC-327-2-FORFEIT#meaning-guide) | Fail | Fail | The reader has to resolve the device, connection to the offence and language reservation at once. |
| [CC-682-5](http://localhost:3137/library/?block=cc-appeals-indictable-procedure&rule=CC-682-5#meaning-guide) | Pass | Pass | The Minister, materials and request condition are identifiable. |
| [CC-676-3](http://localhost:3137/library/?block=cc-appeals-indictable-rights&rule=CC-676-3#meaning-guide) | Pass | Pass | The example of a legal question clarifies the limited appeal ground. |
| [CC-777-2-b](http://localhost:3137/library/?block=cc-extraordinary-remedies-review&rule=CC-777-2-b#meaning-guide) | Fail | Fail | Remittal and the legal limit on punishment are unexplained. |
| [CC-739.2-FULL](http://localhost:3137/library/?block=cc-sentencing-dispositions-restitution&rule=CC-739.2-FULL#meaning-guide) | Pass | Pass | The payment deadline and instalment alternative are clear. |
| [CC-696.75-3](http://localhost:3137/library/?block=cc-appeals-commission-establishment&rule=CC-696.75-3#meaning-guide) | Partial | Partial | The fraction is visible but the professional class requires interpreting another test. |
| [CC-278.32-1](http://localhost:3137/library/?block=cc-records-admissibility&rule=CC-278.32-1#meaning-guide) | Fail | Fail | The two short labels do not convey the publication restrictions and exceptions. |
| [CC-731-1A](http://localhost:3137/library/?block=cc-sentencing-dispositions-discharge&rule=CC-731-1A#meaning-guide) | Partial | Partial | The release option is clear but the sentencing minimum remains hard to identify. |
| [CC-269.1-1](http://localhost:3137/library/?block=cc-assaults&rule=CC-269.1-1#meaning-guide) | Partial | Partial | Official acquiescence is unexplained. |
| [CC-342-1-b](http://localhost:3137/library/?block=cc-theft-devices-misappropriation&rule=CC-342-1-b#meaning-guide) | Pass | Pass | The narrow point about falsifying the card is clear. |
| [CC-715-37-4](http://localhost:3137/library/?block=cc-remediation-agreements-approval&rule=CC-715-37-4#meaning-guide) | Fail | Fail | The reader gets a section number as a yes or no question. |
| [CC-732.2-3-C](http://localhost:3137/library/?block=cc-sentencing-dispositions-probation-administration&rule=CC-732.2-3-C#meaning-guide) | Pass | Pass | The application, hearing and court discretion are identifiable. |
| [CC-430-6-b](http://localhost:3137/library/?block=cc-mischief-general&rule=CC-430-6-b#meaning-guide) | Partial | Partial | The sole-basis qualification is present but bargaining agent and mischief need clarification. |
| [CC-695-1](http://localhost:3137/library/?block=cc-appeals-supreme-court&rule=CC-695-1#meaning-guide) | Partial | Partial | The phrase about an order available below is opaque. |
| [CC-750-6](http://localhost:3137/library/?block=cc-custody-administration&rule=CC-750-6#meaning-guide) | Partial | Partial | The distinction about restoring office is useful but disabilities is ambiguous. |
| [OASP-3-5](http://localhost:3137/library/?block=oas-pension-eligibility-amount&rule=OASP-3-5#meaning-guide) | Pass | Pass | The text answers whether later residence increases the approved partial pension. |
| [OASP-2-MINISTER](http://localhost:3137/library/?block=oas-pension-eligibility-amount&rule=OASP-2-MINISTER#meaning-guide) | Pass | Pass | The full name answers which minister the Act means. |
| [OASP-5-1B](http://localhost:3137/library/?block=oas-pension-eligibility-amount&rule=OASP-5-1B#meaning-guide) | Partial | Partial | Internal block language obscures the retroactive payment exception. |
| [CWB-122.7-1.3b](http://localhost:3137/library/?block=ita-cwb&rule=CWB-122.7-1.3b#meaning-guide) | Fail | Fail | The income comparison and adjustment are hard to trace without numbers. |
| [CWB-122.7-3c](http://localhost:3137/library/?block=ita-cwb&rule=CWB-122.7-3c#meaning-guide) | Fail | Fail | The deduction criteria are unresolved. |
| [CWB-122.7-5b](http://localhost:3137/library/?block=ita-cwb&rule=CWB-122.7-5b#meaning-guide) | Partial | Partial | The Minister’s role is buried in repeated eligibility conditions. |
| [APB-707-2](http://localhost:3137/library/?block=cc-attendance-process-b&rule=APB-707-2#meaning-guide) | Partial | Partial | The deadline is concrete but the judge and custodian’s responsibilities run together. |
| [APB-704-1](http://localhost:3137/library/?block=cc-attendance-process-b&rule=APB-704-1#meaning-guide) | Fail | Fail | Recognizance, sworn information and absconding are unexplained. |
| [APB-708.1](http://localhost:3137/library/?block=cc-attendance-process-b&rule=APB-708.1#meaning-guide) | Fail | Fail | The type of copy and probative force are unclear. |
| [CLC-230-2.2](http://localhost:3137/library/?block=clc-termination&rule=CLC-230-2.2#meaning-guide) | Fail | Fail | The instruction to check a deadline provides no usable decision path. |
