"""Check both local pilots in the same database with disposable review branches."""
import json
import sqlite3
import unittest
import uuid
from unittest.mock import patch

import ontario
import toronto


class TorontoFlow(unittest.TestCase):
    def test_host_identity(self):
        db = sqlite3.connect(":memory:")
        self.addCleanup(db.close)
        host = dict(login="test", id=123, avatar="https://avatars.githubusercontent.com/u/123")
        branch = "refs/test/" + uuid.uuid4().hex
        self.addCleanup(ontario.git, "update-ref", "-d", branch, cwd=toronto.repo)

        def act(action, name="@me", account=host):
            with db:
                return ontario.run(db, dict(action=action, answer="fallback any >= 300",
                    layer="rules", id=toronto.task, name=name, account=host), account=account)

        with patch.object(ontario, "branch", branch):
            with self.assertRaises(ValueError):
                act("claim", account=None)
            self.assertIsNone(act("claim", "test")["work"]["account"])
            act("release", "test")
            self.assertEqual(act("claim")["work"]["account"], host)
            with self.assertRaises(ValueError):
                act("release", "test")
            with self.assertRaises(ValueError):
                act("submit", account=dict(host, id=321))
            act("submit")
            act("judge")
            act("merge")
            self.assertEqual(act("read", account=None)["merged"][0]["account"], host)

    def test_isolated_flow(self):
        branch = "refs/test/" + uuid.uuid4().hex
        self.addCleanup(ontario.git, "update-ref", "-d", branch, cwd=toronto.repo)
        db = sqlite3.connect(":memory:")
        self.addCleanup(db.close)
        registry = json.loads((ontario.ROOT / "data/toronto-pilot.json").read_text())
        self.assertEqual(registry["id"], toronto.task)

        def act(action, answer="", layer="rules", task=toronto.task, name="agent"):
            with db:
                return ontario.run(db, dict(action=action, answer=answer, layer=layer,
                                            id=task, name=name))

        with patch.object(ontario, "branch", branch):
            esa = ontario.source["id"]
            act("claim", task=esa, name="other")
            for task in ("tor-trees-ch813", "unknown"):
                with self.assertRaises(ValueError):
                    act("claim", task=task)
            with self.assertRaises(ValueError):
                act("claim", layer="logic")
            act("claim")
            with self.assertRaises(ValueError):
                act("claim", name="other")
            with self.assertRaises(ValueError):
                act("submit", "sorry")
            for bad in ("always any >= 300", "fallback all >= 300", "fallback any > 300"):
                act("submit", bad)
                self.assertEqual(act("judge")["work"]["status"], "revise")
                with self.assertRaises(ValueError):
                    act("merge")
            for i, layer in enumerate(ontario.layers):
                if i:
                    act("claim", layer=layer)
                act("submit", "fallback any >= 300", layer)
                result = act("judge", layer=layer)
                self.assertEqual(result["work"]["status"], "passed")
                self.assertEqual(len(result["merged"]), i)
                result = act("merge", layer=layer)
                with self.assertRaises(ValueError):
                    act("merge", layer=layer)
            self.assertEqual([m["points"] for m in result["merged"]], [101, 75, 0])
            self.assertIsNone(result["level"])
            self.assertEqual(act("read", task=esa)["work"]["name"], "other")
            self.assertEqual(act("read", task=esa)["merged"], [])


if __name__ == "__main__":
    unittest.main()
