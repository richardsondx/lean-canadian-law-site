"""Cross-check reviewed scopes and structural evidence without changing claims."""

import hashlib, json, runpy, subprocess, unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def read(f):
    return json.loads(f.read_text())


class IndexTests(unittest.TestCase):
    def test_scopes(self):
        scopes = read(ROOT / "data/regional-scopes.json")
        pilots = read(ROOT / "data/regional-blocks.json")
        allrows = pilots + scopes + read(ROOT / "data/building.json")["tasks"]
        self.assertEqual(len({p["id"] for p in allrows}), len(allrows))
        for p in pilots:
            repo = ROOT.parent / "provincial-repos" / p["repo"]
            size = runpy.run_path(str(repo / "tools/size_block.py"))["decision"]
            self.assertEqual(size(12, 60, 40), "below split triggers")
            for args in [(13, 1, 1), (1, 61, 1), (1, 1, 41)]:
                self.assertIn("decision required", size(*args))
            self.assertEqual(size(1, None, None), "estimates pending")
            rows = read(ROOT / "public/indices" / (p["slug"] + ".json"))
            counts = json.loads(subprocess.check_output(
                ["git", "show", p["revision"] + ":results/counts.json"], cwd=repo
            ))
            self.assertEqual(counts["sections"], read(ROOT / "data/province-metrics.json")[p["slug"]]["sections"])
            self.assertEqual(
                sum(len(r[lang]["sections"]) for r in rows for lang in ("en", "fr") if lang in r),
                counts["sections"] + counts.get("groupIdentities", 0) + counts.get("ruleIdentities", 0),
            )
            self.assertEqual(hashlib.sha256((repo / p["file"]).read_bytes()).hexdigest(), p["sha256"])
            review = read(repo / "docs/scope-review.json")
            self.assertEqual(
                {r["id"] for r in review},
                {r["id"] for r in scopes if r["slug"] == p["slug"]},
            )
            for r in review:
                expected = next(t["sha256"] for t in scopes if t["id"] == r["id"])
                self.assertEqual(hashlib.sha256(json.dumps(r, sort_keys=True).encode()).hexdigest(), expected)
                (source,) = [s for s in rows if s["code"] == r["instrument"]]
                for lang, ids in r["sections"].items():
                    self.assertTrue(ids)
                    self.assertEqual(ids, source[lang]["sections"])
            if p["slug"] == "ontario":
                self.assertEqual(len(rows), 3087)
                self.assertEqual(
                    [
                        sum(len(r.get(l, {}).get("sections", [])) for r in rows)
                        for l in ("en", "fr")
                    ],
                    [72988, 64438],
                )


if __name__ == "__main__":
    unittest.main()
