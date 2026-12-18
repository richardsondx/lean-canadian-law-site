"""Run from the site. Compare a read-only copy of the demo receipts with issue decisions."""
from contextlib import closing
from pathlib import Path
import os
import sqlite3
import subprocess
import sys

root = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(root / "federal-claim-preview"))
os.environ["REVIEW_SUFFIX"] = "-combined-demo"
import ontario
import building_gates
from tools.claim_gate import Registry, LAYERS
from tools.regional_merges import reconcile
sys.path.insert(0,str(root/"federal-claim-preview/tests"))
from test_regional_merges import fixture

def test_demo():
    demo = root / "municipal-review/combined-demo.sqlite"
    previous = Path.cwd()
    try:
        os.chdir(root / "federal-claim-preview")
        registry = Registry()
    finally:
        os.chdir(previous)
    with closing(sqlite3.connect(":memory:")) as db:
        with closing(sqlite3.connect(demo.as_uri()+"?mode=ro",uri=True)) as source:
            source.backup(db)
        for key in ("on-esa-20-2","tor-813-12f"):
            evidence = building_gates.run(db,dict(id=key,action="read"),None,ontario.run)
            assert [r["layer"] for r in evidence["merged"]] == list(LAYERS[1:])
            repo=registry.catalog[key]["repo"]
            cwd=root/("municipal-repos" if key=="tor-813-12f" else "provincial-repos")/repo
            for n, record in enumerate(evidence["merged"],1):
                layer,sha=record["layer"],record["sha"]
                event=fixture(key,repo,layer,n,sha)
                path=f"richardsondx/{repo}/pulls/{n}"
                diff=subprocess.check_output(["git","diff-tree","--no-commit-id","--numstat","-r",sha],cwd=cwd,text=True)
                additions,_,filename=diff.strip().split("\t")
                event[path+"/files?per_page=100"]=[dict(filename=filename,status="added",additions=int(additions))]
                get=lambda url,many=False:event[url]
                if key=="tor-813-12f" and n==1:
                    assert "Prerequisite" in reconcile(registry,repo,n,get)
                    # Fixture prerequisites live only in this temporary registry.
                    for dep in registry.catalog[key]["requires"]:
                        registry.reviews[dep]={level:"d"*64 for level in LAYERS}
                assert registry.regional(key,layer,"agent") is None
                if n < 3:
                    assert registry.regional(key,LAYERS[n+1],"agent")
                assert reconcile(registry,repo,n,get)=="accepted"
                assert reconcile(registry,repo,n,get)=="already recorded"
                if n < 3:
                    assert registry.regional(key,LAYERS[n+1],"agent") is None
                print(filename,sha[:8],"unlocked",LAYERS[n+1] if n<3 else "complete")
            for layer in LAYERS:
                assert registry.regional(key, layer, "challenger")
            print(key, "existing merges preserved", sum(r["points"] for r in evidence["merged"]))

if __name__=="__main__":
    test_demo()
