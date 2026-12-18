"""Local registry and agent integration tests. Never move the reviewer's branch."""

import json, sqlite3, unittest, uuid, subprocess
import ontario as pilot
from pathlib import Path


class Review(unittest.TestCase):
    def test_registry(self):
        rows = json.loads((pilot.ROOT / "data/regional-blocks.json").read_text())
        tasks = json.loads((pilot.ROOT / "data/building.json").read_text())["tasks"]
        self.assertEqual(len({r["id"] for r in rows + tasks}), len(rows + tasks))
        self.assertEqual(len({r["slug"] for r in rows}), 7)
        self.assertEqual(sum(t["scope"] == "municipal" for t in tasks), 15)
        for r in rows:
            cwd = pilot.repo.parent / r["repo"]
            self.assertEqual(
                json.loads((cwd / "docs/rules-blocks.json").read_text()), [r]
            )
            subprocess.run(["python3", "tools/check_blocks.py"], cwd=cwd, check=True)

    def test_flow(self):
        original = pilot.branch
        pilot.branch = "refs/test/" + uuid.uuid4().hex
        db = sqlite3.connect(":memory:")

        def act(action, answer="", layer="rules", name="test"):
            with db:
                return pilot.run(
                    db,
                    dict(
                        id=pilot.source["id"],
                        action=action,
                        layer=layer,
                        name=name,
                        answer=answer,
                    ),
                )

        try:
            act("claim")
            with self.assertRaises(ValueError):
                act("claim", name="other")
            with self.assertRaises(ValueError):
                act("release", name="other")
            with self.assertRaises(ValueError):
                act("submit", "sorry")
            for bad in ["always >= 30", "agreement > 30"]:
                act("submit", bad)
                self.assertEqual(act("judge")["work"]["status"], "revise")
                with self.assertRaises(ValueError):
                    act("merge")
            self.assertFalse(act("read")["merged"])
            for layer in pilot.layers:
                if layer != "rules":
                    act("claim", layer=layer)
                act("submit", "agreement >= 30", layer)
                self.assertEqual(act("judge", layer=layer)["work"]["status"], "passed")
                act("merge", layer=layer)
                with self.assertRaises(ValueError):
                    act("merge", layer=layer)
            result = act("read")
            self.assertEqual(sum(m["points"] for m in result["merged"]), 226)
            self.assertEqual(sum(m["rules"] for m in result["merged"]), 1)
        finally:
            db.close()
            pilot.git("update-ref", "-d", pilot.branch)
            pilot.branch = original


if __name__ == "__main__":
    unittest.main()
