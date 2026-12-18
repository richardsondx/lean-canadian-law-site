"""Refresh the local counts used by the province pages from the seven Git snapshots."""
import json
import subprocess
from pathlib import Path

root = Path(__file__).resolve().parents[1]
metrics = {}
for task in json.loads((root / "data/regional-blocks.json").read_text()):
    repo = root.parent / "provincial-repos" / task["repo"]
    def git(*args):
        return subprocess.check_output(["git", *args], cwd=repo, text=True).strip()
    rev = git("rev-parse", "HEAD")
    c = json.loads(git("show", rev + ":results/counts.json"))
    ns = task["slug"] == "nova-scotia"
    keys = ("internal_refs", "external_refs", "def_refs") if ns else ("internalRefs", "externalRefs", "defRefs")
    metrics[task["slug"]] = dict(
        revision=rev, sections=c["sections"],
        internal=c["internal_faults"] if ns else c["faults"]["internal"],
        references=sum(c[k] for k in keys),
    )
(root / "data/province-metrics.json").write_text(json.dumps(metrics, indent=2) + "\n")
