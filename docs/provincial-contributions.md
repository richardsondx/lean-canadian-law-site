# Provincial contribution audit and local test guide

18 December 2026 · Read-only comparison of the ten configured provincial repositories with the [federal contribution guide](https://github.com/richardsondx/lean-canadian-law/blob/718ecf17bab0502119b1297044f659ac1f144a7e/CONTRIBUTING.md). The preview does not change any law repository.

## Try the flow

1. On Contribute, select Provincial or Municipal. Choose Text, Rules, Logic or Meaning. The selected layer stays active when switching scope. The recorded view counts available evidence. The local view counts your practice merges.
2. Choose Local practice, then Text and an open tile. Enter an alias and claim. Use Fill example to see the expected format, submit, run the judge and merge. The claim lasts 48 hours, with progress renewing it up to 14 days. Each alias may hold two Rules claims and two Logic claims independently.
3. For a failed review on Ontario’s English statutes exercise, submit `n < 12` at Rules. Read the reason, try `n >= 14`, resubmit, judge and merge. At Logic try `n > 13`. Lean can prove that formulation equivalent over natural numbers. At Meaning try `011` for 13, 14 and 15.
4. Change the alias between claims to test attribution. Use the local leaderboard filters or return to the province and select Local practice. Reset practice clears all attempts and points in that browser profile, including other local aliases.

The local judge checks the exact source identifier and records its hash. Rules requires faithful transcription. Logic runs Lean 4.23.0 over a generated theorem for all natural numbers. Meaning checks a three-case boundary vector, parses two controlled-language sentences independently and proves equivalence to the merged logic. Only a validated comparison and bounded natural-number literal can reach the proof generator. Submitted code is never executed. A test clause is fictional even when the task name is real.

The [federal scoring file](https://github.com/richardsondx/lean-canadian-law/blob/718ecf17bab0502119b1297044f659ac1f144a7e/docs/scoring-v2.json) sets 100 points for a block, one per rule, 75 for a lift and 50 for a bilingual proof. The workshop gives 0 for pinning Text, 101 for one rule, 75 for Logic and 50 for Meaning. It awards once per successful merge. The existing site’s older points guide and public scores are untouched.

## What is available

Seven public trees were inspected, including root files, tool inventories, templates, workflows, status records, counts, README and contribution instructions where present. Each has a core Basic and Index module, a pinned Lean 4.23.0 toolchain and a Lean workflow. Six workflows smoke-test selected shards. Nova Scotia iterates over all generated shards. Structural checks and build verdicts provide evidence for Text only. None of these seven trees contained the federal block registry, three layer-specific claim templates, semantic review workflow and score publisher as a complete set.

The regional inventory has 26 source groups and two shared Ontario code tasks. Twenty source groups have recorded indexed material. The municipal roadmap has 19 tasks including those same two Ontario tasks. There are 45 distinct practice IDs. A shared task uses one history and one award. Source groups are deliberately coarse until province-specific block registries exist. They are not a measure of the percentage of law formalized.

| Province and inspected revision | Existing workflow | Next adjustment before accepting public work |
| --- | --- | --- |
| [Ontario](https://github.com/richardsondx/lean-ontario-law/tree/560dff10283443a7f5847fc14bda3a6a9c0ccd5e) | OnLaw, English and French statutes and regulations, local defect and audit forms | Preserve schedule context in section IDs, link paired versions and keep building code deltas separate. Require maintainer regeneration for generator changes. |
| [Alberta](https://github.com/richardsondx/lean-alberta-law/tree/ee4c35b2bcf7e6cf9535cdfd05c3e559ae0252af) | AbLaw, English acts and regulations, defect and audit forms | Require source inclusion and exclusion checks. Define an English semantic review path without inventing French source coverage. |
| [British Columbia](https://github.com/richardsondx/lean-british-columbia-law/tree/5bbab5dc55ebac668681df39ab25d678197c7801) | BcLaw, CiviX XML and pattern-derived internal links. No root contribution guide or issue templates observed. | Add onboarding and claim routing first. Separate tagged evidence from estimated extraction accuracy. Keep Vancouver adoption checks local. |
| [Manitoba](https://github.com/richardsondx/lean-manitoba-law/tree/e8d44477e4a0c51dfd4c1f9ede213bd60588a3d8) | MbLaw, bilingual instrument pairs, local forms and central build claim 31 | Key shared instruments once with language-specific spans. Check excluded notes and retain golden cases independent of extraction. |
| [Saskatchewan](https://github.com/richardsondx/lean-saskatchewan-law/tree/4178ca6ad027e37ec8edf9a8d6e2398a635d4bbd) | SkLaw, English catalogue, table parser and central build claim 71 | Pin catalogue IDs, split table and cross-reference regression tests, then add typed conditions. |
| [Nova Scotia](https://github.com/richardsondx/lean-nova-scotia-law/tree/acf0b2ead12139199331de1abb14fc7973cc40cd) | NsLaw, HTML and PDF sources, central tracker required, build claim 1145 | Keep raw text out of the repo. Record extraction method, page anchors and before/after counts. Preserve sequential shard checks. |
| [New Brunswick](https://github.com/richardsondx/lean-new-brunswick-law/tree/daece1a4febfd9f70206113a8d5201479e14ffed) | NbLaw, bilingual groups, local forms and central build claim 246 | Pair statute and regulation references by language and section. Record divergent readings separately before a joint proof. |
| Quebec | Configured lean-quebec-law returned 404 | Keep permissions pending. Verify permitted bilingual source handling before ingestion. |
| Newfoundland and Labrador | Configured lean-newfoundland-law returned 404 | Resolve the source permission and existing project claim before creating any new public claim. |
| Prince Edward Island | Configured lean-pei-law returned 404 | Verify source permission, intended repository and maintainer before opening public tasks. |

A 404 does not establish that a private repository does not exist. The last three rows use the site's permission flags and offer only fictional practice. A central build claim is historical evidence, not a lease on every future block.

## Public integration still required

1. Keep one central claim namespace scoped by jurisdiction, source, block and layer. Register each target repository and stable source key. Preserve local defect templates. Require the exact head revision, evidence and author for each submission.
2. Add a small hand-written Rules module and registry per repo, outside generated directories. Make golden cases, pinned source versions, exception coverage and an independent second reading prerequisites to acceptance.
3. Add Logic and Meaning checks tied to the previously merged block revision. Require a named drafter and independent reader. Define single-language review separately wherever official paired texts are missing. Never award bilingual proof credit for a translation alone.
4. Extend the [federal site-data feed](https://github.com/richardsondx/lean-canadian-law/blob/718ecf17bab0502119b1297044f659ac1f144a7e/.github/workflows/site-data.yml) to consume verified merge events from allowlisted repositories, deduplicate by block and revision and preserve credit on reversals. Test concurrent claims, stale revisions and duplicate event delivery before enabling writes.

Local SQLite is isolated by browser profile. Aliases are for testing and provide no identity assurance. This setup simulates review submission and merge. It does not open GitHub issues, create pull requests, run the production Steward or publish scores.

## Local reproduction

Use the existing Node dependencies. Run `node_modules/.bin/next build`, then `python3 scripts/local_workshop.py` on loopback port 4178. Run `python3 scripts/test_local_workshop.py` for the workflow tests and `node scripts/building.test.mjs` for release-phase controls. Refresh the source inventory separately with `python3 scripts/province-sources.py` using authenticated GitHub CLI. No refresh is needed to use the checked-in preview.
