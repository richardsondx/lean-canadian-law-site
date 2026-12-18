# Local prerequisites

Federal checks use the current site registry for each block. New Rules work requires a recorded bilingual Text landing and completion of every listed dependency. Logic requires completed Rules. A new Meaning task requires completed Rules and integrated Logic. Keep claims, reviews and previously verified proofs visible, including older proof work that predates integration. A stale snapshot still pauses suggestions. The local federal-claim-preview checkout also enforces GitHub issue prerequisites through its claim gate. The issue automation is separate from the loopback workshop.

In the seven provincial repositories, indexing earns Text attribution. A separate review of the cited edition and scope opens Rules for that block. Accepted Rules open Logic and accepted Logic opens Meaning. The existing Ontario ESA and Toronto pilot flows keep their Git receipts. Other provincial reviews use the same independent evidence review as the municipal challenge. A submitted URL or a claim alone cannot unlock the next layer. These reviews do not create Lean merges or award merge points.

For local independent acceptance use the procedure in [municipal unlocks](municipal-unlocks.md) with the relevant provincial block ID and the same preview database. Check the evidence manually before accepting. Run the isolated regression tests from the site directory.

```sh
node --experimental-strip-types scripts/federal-gates.test.mjs
python3 scripts/test_building_gates.py
```

## Regional GitHub acceptance tests

Use sibling checkouts named federal-claim-preview, provincial-repos/lean-*-law and municipal-repos/lean-toronto-law. The central worker and its tests live under federal-claim-preview. Run python3 -m unittest discover -s tests -p test_regional_merges.py there. To replay the six local pilot commits against simulated PR events, run python3 scripts/test_github_receipts.py from the site with the local combined demo database and local-reviewed-combined-demo refs available. The replay copies SQLite into memory and supplies simulated upstream prerequisites for Toronto. Never publish the demo database or the simulated approvals.
