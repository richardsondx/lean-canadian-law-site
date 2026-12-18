"""Generate the protected central claim catalogue. No local test receipts are published."""
import json
from pathlib import Path
import building_gates as gates

def catalog():
    result = {}
    for t in gates.PROVINCIAL + gates.BOARD + [gates.PILOT]:
        stage = t["layer"]
        groups = [] if stage == 1 else gates.groups(t["city"])[:1 if stage == 2 else stage]
        result[t["id"]] = dict(repo=t["repo"], requires=[p["id"] for group in groups for p in group],
            missing=any(not group for group in groups), holder=t.get("holder"),
            draft=t.get("state"), review=t in gates.BOARD)
    result["on-esa-20-2"] = dict(repo="lean-ontario-law",requires=[],missing=False,review=False)
    return result

if __name__=="__main__":
    dest=Path(__file__).resolve().parents[2]/"federal-claim-preview/docs/claim-catalog.json"
    dest.write_text(json.dumps(catalog(),indent=2,sort_keys=True)+"\n")
    import shutil
    root=dest.parents[2]
    for repo in [*root.glob("provincial-repos/lean-*-law"),*root.glob("municipal-repos/lean-*-law")]:
        ids=sorted(k for k,v in catalog().items() if v["repo"]==repo.name)
        assert ids, repo
        (repo/"docs/claim-ids.json").write_text(json.dumps(ids,indent=2)+"\n")
        shutil.copyfile(Path(__file__).with_name("regional_route.py"), repo/"tools/regional_route.py")
        wf=repo/".github/workflows/claim-route.yml"
        wf.parent.mkdir(parents=True,exist_ok=True)
        wf.write_text("""name: Central claim routing
on:
  issues:
    types: [opened, reopened, edited]
permissions:
  contents: read
  issues: write
  pull-requests: read
concurrency: regional-claim-${{ github.event.issue.number }}
jobs:
  route:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          persist-credentials: false
      - run: python3 tools/regional_route.py --apply
        env:
          GH_TOKEN: ${{ github.token }}
""")
        approval=wf.with_name("regional-merge.yml")
        approval.write_text(Path(__file__).with_name("regional-merge.yml").read_text())
        guide=repo/"docs/regional-approval.md"
        guide.write_text("""# Regional PR approval

Use one claimed block and layer per PR. Add one line to the PR description, substituting your central reservation number.

`Regional claim: https://github.com/richardsondx/lean-canadian-law/issues/123`

The account filing the PR must own the central claim. Keep the claim open until acceptance. A separate repository reviewer must approve the final head before the PR merges into the default branch. A merge alone does not certify a layer.

For standard blocks change contributions/<block-id>/text.md or contributions/<block-id>/<layer>.lean for rules, logic and meaning. Building reviews use a .md report for each layer. The Ontario ESA and Toronto Chapter 813 pilots keep their existing files under OnLaw/ESA20 or TorontoLaw/Ch813F with Rules.lean, Logic.lean or Meaning.lean appended.

The central workflow rechecks GitHub and prerequisites before advancing. Optional merge notifications accelerate the scheduled check. No contributor token belongs in the PR.
""")
