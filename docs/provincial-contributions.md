# Provincial contribution audit and local test guide

18 December 2026 · [Disk audit and counts](regional-disks.md)

## Local Ontario test

The seven local checkouts in `../provincial-repos` contain a scoped pilot registry, a hand-written Lean schema, a checker, review templates and contribution guidance. Original project checkouts and public services are unchanged. All seven checks run in `python3 scripts/test_regional.py`. Each non-Ontario pilot still needs additional evidence and a submission adapter.

Open [Ontario Rules](http://127.0.0.1:4178/tasks/on-esa-20-2/?layer=rules&from=province) and choose an alias. The [English](https://www.ontario.ca/laws/statute/00e41) and [French](https://www.ontario.ca/lois/loi/00e41) records use the consolidation dated 10 December 2026. The local test covers only agreement and summed minutes for two actual breaks in one consecutive five-hour period. Assume a covered employee, no overlapping breaks, positive whole minutes and durations totalling at most 300. It cannot check a schedule. See the [Ontario manual](https://www.ontario.ca/document/employment-standard-act-policy-and-interpretation-manual/part-vii-hours-work-and-eating-periods).

Use the page or the same agent CLI from the Ontario checkout. Replace Maple with the alias you want to test. When switching clients, refresh to see new state.

```sh
python3 tools/check_esa.py ../../municipal-review/en.json ../../municipal-review/fr.json
python3 tools/contribute.py read
python3 tools/contribute.py claim Maple
python3 tools/contribute.py submit Maple 'agreement > 30'
python3 tools/contribute.py judge Maple
python3 tools/contribute.py submit Maple 'agreement >= 30'
python3 tools/contribute.py judge Maple
python3 tools/contribute.py merge Maple
git show local-reviewed
```

For the next layers, append `"" logic` or `"" meaning` after the alias on claim, judge and merge. Append the layer after the expression on submit. Use release with the same arguments as claim to drop an active lease. Leases run for 48 hours with a hard 14-day limit. All local clients share the same single block. Aliases are unauthenticated. A competing client can impersonate another alias. Keep this on loopback.

The server generates Lean from a restricted grammar. It writes a Git commit using a temporary index and checks that immutable submission with Lean 4.23. Successful merges advance the separate local-reviewed branch. Local points are derived from its history and SQLite receipts. Retain both together. The constants follow [federal scoring v2](https://github.com/richardsondx/lean-canadian-law/blob/718ecf17bab0502119b1297044f659ac1f144a7e/docs/scoring-v2.json). The [local leaderboard](http://127.0.0.1:4178/contributors/#local) awards 101, 75 and 50. No production Steward, GitHub issue or public leaderboard is involved. The old fictional workshop remains isolated at its legacy URL.

## What is available

Seven public trees were inspected, including root files, tool inventories, templates, workflows, status records, counts, README and contribution instructions where present. Each has a core Basic and Index module, a pinned Lean 4.23.0 toolchain and a Lean workflow. Six workflows smoke-test selected shards. Nova Scotia iterates over all generated shards. Structural checks and build verdicts provide evidence for Text only. None of these seven trees contained the federal block registry, three layer-specific claim templates, semantic review workflow and score publisher as a complete set.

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

A 404 does not establish that a private repository does not exist. The last three rows use the site's permission flags and have no registered contribution blocks. A central build claim is historical evidence, not a lease on every future block.

## Public integration still required

1. Keep one central claim namespace scoped by jurisdiction, source, block and layer. Register each target repository and stable source key. Preserve local defect templates. Require the exact head revision, evidence and author for each submission.
2. Extend the pilot Rules modules and registries outside generated directories. Make golden cases, pinned source versions, exception coverage and an independent second reading prerequisites to acceptance.
3. Add Logic and Meaning checks tied to the previously merged block revision. Require a named drafter and independent reader. Define single-language review separately wherever official paired texts are missing. Never award bilingual proof credit for a translation alone.
4. Extend the [federal site-data feed](https://github.com/richardsondx/lean-canadian-law/blob/718ecf17bab0502119b1297044f659ac1f144a7e/.github/workflows/site-data.yml) to consume verified merge events from allowlisted repositories, deduplicate by block and revision and preserve credit on reversals. Test concurrent claims, stale revisions and duplicate event delivery before enabling writes.

## Local reproduction

Use the existing Node dependencies. Run `node_modules/.bin/next build`, then `python3 scripts/local_workshop.py` on loopback port 4178. Run `python3 scripts/test_local_workshop.py` for the workflow tests and `node scripts/building.test.mjs` for release-phase controls. Refresh the source inventory separately with `python3 scripts/province-sources.py` using authenticated GitHub CLI. No refresh is needed to use the checked-in preview.
