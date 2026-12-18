# Toronto local contribution walkthrough

New claims now follow [municipal prerequisites](municipal-unlocks.md). The commands below apply once the prerequisites are accepted. The earlier completed demo remains visible.

Open [the task](http://127.0.0.1:4178/tasks/tor-813-12f/?layer=rules#agent) and copy the agent brief. The site and the CLI use the same loopback API. The single-user preview reads the GitHub CLI account once at startup when LAW_HOST_ACCOUNT=1. Check the account returned by the read command. Use @me to bind the claim and accepted work to that account. Typed names never earn GitHub credit. Any process on this Mac can use the preview, so this must stay on loopback. Restart after switching GitHub accounts. The source is [Chapter 813, page 16](https://www.toronto.ca/legdocs/municode/1184_813.pdf#page=16), edition of September 1, 2026. Only the condition in § 813-12F is modelled. Do not use this to decide whether a permit is needed.

Run from the workspace root with the local preview running on port 4178. Check that the PDF hash matches the manifest and read the clause first.

```sh
cd municipal-repos/lean-toronto-law
cat docs/813-12f.json
shasum -a 256 docs/813.pdf
python3 tools/contribute.py read
python3 tools/contribute.py claim @me
python3 tools/contribute.py submit @me 'fallback any > 300'
python3 tools/contribute.py judge @me
# Expect revise. Correct the inclusive boundary.
python3 tools/contribute.py submit @me 'fallback any >= 300'
python3 tools/contribute.py judge @me
```

Inspect the returned revision with `git show <sha>`. Only after checking the passing revision, run `python3 tools/contribute.py merge @me`. Check [local credit](http://127.0.0.1:4178/contributors/?scope=municipal#local). To release an unfinished claim run `python3 tools/contribute.py release @me`. Claims expire after 48 hours without activity and have a 14-day limit.

Repeat with `logic`, then `meaning`, as the final argument to each action. Include an empty answer for non-submit actions, e.g. `python3 tools/contribute.py claim @me "" logic`. The first reviewed merge earns 101 points, Logic earns 75 and the English-only Meaning exercise earns zero. Git stores submissions under refs/submissions and advances local-reviewed on acceptance. The completed demo uses local-reviewed-combined-demo and a separate SQLite file on port 4186.

The constrained answer format generates Lean predicates. Lean checks equivalence against a manually encoded reference and the accepted prior layer. It cannot check the reference reading against the PDF. The scoped test leaves the original Chapter 813 proposal and all challenge prerequisites intact. For another local task, register its specific clause, edition, source hash, isolated ownership, acceptance checks and scoring. For public use, independently review the reading, resolve any existing claims, enforce dependencies and authenticate contribution and merge events.
