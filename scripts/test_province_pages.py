"""Check the static province pages after running next build."""

from html.parser import HTMLParser
import json
from pathlib import Path
import unittest

root = Path(__file__).resolve().parents[1]


class Cards(HTMLParser):
    def __init__(self):
        super().__init__()
        self.links = []
        self.layers = []

    def handle_starttag(self, tag, attrs):
        attr = dict(attrs)
        if tag == "section" and attr.get("id", "").startswith("layer-"):
            self.layers.append(attr["id"])
        if tag == "a" and "btile" in attr.get("class", "").split():
            self.links.append(attr["href"])


class ProvincePages(unittest.TestCase):
    def test_cards(self):
        tasks = [
            row
            for file in ["regional-blocks", "regional-scopes"]
            for row in json.loads((root / "data" / f"{file}.json").read_text())
        ]
        levels = ["text", "rules", "logic", "meaning"]
        for slug in {row["slug"] for row in tasks}:
            with self.subTest(slug=slug):
                page = Cards()
                page.feed(
                    (root / "out/jurisdictions" / slug / "index.html").read_text()
                )
                keys = [row["id"] for row in tasks if row["slug"] == slug]
                self.assertEqual(page.layers, ["layer-" + level for level in levels])
                self.assertEqual(
                    page.links,
                    [
                        f"/tasks/{key}/?layer={level}&from=province"
                        for level in levels
                        for key in keys
                    ],
                )
                for key in keys:
                    self.assertTrue((root / "out/tasks" / key / "index.html").exists())


if __name__ == "__main__":
    unittest.main()
