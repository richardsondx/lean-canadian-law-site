import unittest
from copy import deepcopy
from local_workshop import update, fixture, DAY, TOPICS, expression


class Workshop(unittest.TestCase):
    def setUp(self):
        self.state = dict(version=0, work={}, merged={}, history=[])
        self.key = "ontario"
        self.now = 1

    def do(self, a, draft="", name="Alex", version=None):
        next_state = deepcopy(self.state)
        update(
            next_state,
            dict(
                action=a,
                key=self.key,
                name=name,
                draft=draft,
                version=self.state["version"] if version is None else version,
            ),
            self.now,
        )
        self.state = next_state

    def text(self):
        self.do("claim")
        self.do("submit", fixture(self.key)["ref"])
        self.do("judge")
        self.do("merge")

    def test_flow(self):
        for key, op, k, answers in [
            ("ontario", ">=", 14, "011"),
            ("tor-ch363-building-permits", ">=", 48, "011"),
            ("ontario-fr-r", "<=", 30, "110"),
        ]:
            self.key = key
            self.text()
            self.assertRaises(ValueError, self.do, "merge")
            for stage, value in enumerate([f"n {op} {k}", f"n {op} {k}", answers], 1):
                self.do("claim")
                self.do(
                    "submit",
                    ["", "n < 0", "n = 1" if k == 30 else "n > 999", "000"][stage],
                )
                self.do("judge")
                self.assertEqual(self.state["work"][key]["status"], "changes")
                self.assertRaises(ValueError, self.do, "merge")
                self.do("submit", value)
                self.do("judge")
                self.assertEqual(self.state["work"][key]["status"], "accepted")
                self.do("merge")
                self.assertRaises(ValueError, self.do, "merge")
            self.assertEqual(sum(x["points"] for x in self.state["merged"][key]), 226)
            self.assertRaises(ValueError, self.do, "claim")
        self.do("reset")
        self.assertFalse(self.state["merged"])

    def test_claim(self):
        self.do("claim")
        self.assertRaises(ValueError, self.do, "claim", name="Max")
        self.assertRaises(ValueError, self.do, "submit", "a", name="Max")
        self.assertRaises(ValueError, self.do, "release", version=0)
        self.do("release")
        self.do("claim")
        self.now += 2 * DAY
        self.do("claim", name="Max")
        self.assertEqual(self.state["work"][self.key]["name"], "Max")

    def test_cap(self):
        for key in ["ontario", "alberta", "saskatchewan"]:
            self.key = key
            self.text()
            if key == "saskatchewan":
                self.assertRaises(ValueError, self.do, "claim")
            else:
                self.do("claim")

    def test_sources(self):
        self.assertEqual(len(TOPICS), 45)
        self.assertIsNone(expression("n >= 1\n#eval 3"))
        self.assertIsNone(expression("n >= 99999999999"))


if __name__ == "__main__":
    unittest.main()
