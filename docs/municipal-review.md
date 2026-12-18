# Municipal and provincial law · implementation review

18 December 2026 · Local preview, based on site f1df6fc and the board from b1a26b0.

## Recommendation

Open the review experience first. Keep new claims closed until one Part 3 rule has a traceable source, a verified proof and an independently reproducible review. The branch describes a board, not evidence of finished law. All 19 tasks retain their original IDs, holders, states, layers, source names, briefs and destinations. The three reported completions, five claims and one inherited item remain provisional. No task has been promoted to verified. Both national tasks are already assigned or reported done. The immediate contribution is an independent Part 3 review.

## What changed on the site

The [live homepage](https://law.nshipyard.com/) already had the blueprint and federal wheel. The preview keeps the federal lead and places the challenge and ten provincial shortcuts after the federal research link. The federal numbers remain separate. The existing contribution desk gives direct access to both new routes.

| Route | What a visitor can do |
| --- | --- |
| /provincial/ | Open a block from the disk or select a province card. See public repositories, compiled section counts and recent commits. Open an existing jurisdiction page. |
| /jurisdictions/ontario/ | See Ontario activity and follow the Toronto or Ottawa project. Both include the shared Ontario work. |
| /municipal/ | Pick a task on the disk or filter by city. Use the four evidence layers and open dedicated detail pages. See [disk audit](regional-disks.md). |
| /library/ | Keep the federal interactive examples and choose a jurisdiction level. |
| /library/provincial/ | Open the catalogue filtered to a province with indexed titles. Missing titles are explicit. |
| /library/municipal/ | Search draft source names and identifiers, follow issuer references, and open a task. The index does not certify currency or applicability. |
| /municipal.txt | Read review constraints and national task descriptions. It gives no authority to claim or publish. |

## What the original plan missed

1. **Adoption is a dependency.** The [NRC adoption guide](https://nrc.canada.ca/en/certifications-evaluations-standards/codes-canada/model-code-adoption-across-canada) is a starting point. A national model, a provincial statute repository and a dated local rule answer different questions. Record the actual adoption instrument and exceptions for each place. Preserve the [Vancouver building by-law](https://vancouver.ca/your-government/vancouver-building-bylaw.aspx) as a local source.
2. **A missing prerequisite can unlock the wrong task.** Calgary has zoning and no recorded local building review. An empty list passes a naive all-complete test. The gate requires nonempty checked sets for national, provincial and local work. Toronto can progress while Ottawa is pending. Vancouver needs a recorded BC dependency or a reviewed applicability exception. Calgary, Edmonton and Montréal need both provincial and local prerequisites. Obtain applicable source permissions before ingestion.
3. **Source versions matter.** The draft names Ottawa 2008-250 alone. [Ottawa’s transition notice](https://ottawa.ca/en/living-ottawa/laws-licences-and-permits/laws/laws-z/zoning-law-2008-250-consolidation) also identifies 2026-50 and appeals. The preview flags this task. Record the relevant dates and site-specific exceptions before formalization. Montréal’s link is a Ville-Marie example, not citywide evidence.
4. **Progress has different units.** The municipal disk counts task records. The province disk counts provinces. Neither contributes to the federal rule total. A commit is activity, never proof. Count a shared Ontario task once even when both cities display it.

## Release sequence

| Stage | Owner | Exit test |
| --- | --- | --- |
| Source pilot | Source steward | Pin permission, issuer, canonical URL, edition, SHA-256, clause, page, bounding box, adoption, effective dates and exceptions for one Part 3 table. Resolve discrepancies before extraction. |
| Independent reading | Pipeline maintainer | In law-semantica-pipeline, parse numbers, units, structure and tables deterministically. Two independent model families read the clause. A third checks the result against the source. Disagreement stops the job for human review. |
| Lean and review | Core maintainer | Keep types and national rules in lean-canada-building-core. Test both sides of each threshold and exceptions. Check contradiction, nonsensical results, nonfunctional rules and incoherence. Record reviewer, proof revision and CI output. |
| Claims and credit | Registry maintainer | Add namespaced task IDs to the existing claim service. Recheck dependencies server-side, reject duplicate reservations atomically and provision an approved repo on first claim. Verify legacy holders. Credit only a reviewed merge once per task and revision. Test stale claims, concurrent requests, releases and retries before enabling writes. |
| Local expansion | Provincial and city maintainers | Add provincial deltas to dedicated code repos, keeping statute corpora separate. Use city namespaces for shared provincial municipal repos. Verify exceptions and inheritance per city. Treat all later layers as city-specific after the shared base. |
| Maintenance | Site maintainer | Refresh activity with the site data workflow. On changed source hashes, invalidate affected reviews and dependent rules, rerun checks and retain historical versions. Publish only after owner review. |

## Reproduce locally

Run `node scripts/building.test.mjs` for dependency controls. Run `node scripts/building-activity.mjs` with authenticated GitHub CLI to refresh the snapshot, then `node_modules/.bin/next build` to export. The normal npm prebuild also refreshes unrelated federal data. Serve out on loopback. No production workflow was changed.

The snapshot counts unique default-branch commit SHAs per repository by Toronto committer date, including the partial final day. December 12–18 had 13 commits across seven public provincial repositories. Six planned municipal repositories returned no public history. The Ontario code repo is a separate planned destination. Missing repositories display dashes. Existing quiet repositories show zero. The shared base is excluded from both series. The current export uses a fixed snapshot and no automatic refresh.

## Preview network requirements

The static pages are served on loopback. As on the existing site, current jurisdiction and federal coverage data require HTTPS access to raw.githubusercontent.com. The recorded holder’s avatar uses github.com and avatars.githubusercontent.com. Without those resources, the board, links and activity snapshot remain local, but jurisdiction counts fall back to baked values and the avatar can be missing. The locked-down Handover browser blocks those requests and reports a network failure even when all six UI checks pass. No claim service is called by the municipal page.
