# Municipal unlocks in the local preview

Start at a city's #dependencies section. A review claim is separate from the original draft assignment. Text, Rules, Logic and Meaning open in sequence per block. An accepted layer advances the next one. Draft statuses, claims and submitted work never supply acceptance. Existing accepted work remains visible.

The server reads the stage numbers from data/building.json. Both national blocks must finish before provincial and city building reviews, which can proceed in parallel. Zoning requires the applicable province and city's building reviews. Permit conditions require that city's zoning. Fees and licensing require that city's permit conditions. Missing groups block advancement. A narrow Chapter 813 pilot does not certify Chapter 813 as a whole. The completed pilot remains on port 4186. New pilot claims follow the prerequisite checks on port 4178.

## Review procedure

1. Claim the open review on a task page. Submit an HTTPS evidence link followed by the edition, pinpoint citation and findings on a new line. Include a reproducible proof or review report for later layers. A pending submission stays reserved until approval or release.
2. A different reviewer checks the evidence, including source authenticity, scope, version, exceptions and appropriate tests. If changes are needed the author can resubmit. Each revision has a distinct digest whenever its evidence changes.
3. From the site directory, the independent reviewer uses their own signed-in GitHub CLI identity and the digest under Submitted evidence. Use the same LAW_PREVIEW_DB as the server. Default is the 4178 database. For 4186 set LAW_PREVIEW_DB to the absolute path of municipal-review/combined-demo.sqlite.

```sh
python3 scripts/building_gates.py TASK_ID text SUBMISSION_DIGEST
python3 scripts/building_gates.py TASK_ID rules SUBMISSION_DIGEST --rules VERIFIED_RULE_COUNT
```

Use logic or meaning in place of text for the remaining reviews. The reviewer cannot be the submitter or recorded draft holder. Acceptance records the decision, it does not independently determine legal correctness. These review records have no automatic leaderboard award. The existing Git-backed pilots retain their scoring. The UI refreshes on focus and every 30 seconds while visible. No release toggle or rebuild is needed.

Run python3 scripts/test_building_gates.py for an isolated check of the five stages. Do not use synthetic approvals on a reviewer's database.
