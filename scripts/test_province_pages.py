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
        self.collapsed = []
        self.complete_layers = []

    def handle_starttag(self, tag, attrs):
        attr = dict(attrs)
        if tag == "section" and attr.get("id", "").startswith("layer-"):
            self.layers.append(attr["id"])
        if tag == "details" and attr.get("class") == "completedLayer" and "open" not in attr:
            self.complete_layers.append(self.layers[-1])
        if tag == "details" and "act-group" in attr.get("class", "").split() and "open" not in attr:
            self.collapsed.append(self.layers[-1])
        if tag == "a" and "btile" in attr.get("class", "").split():
            self.links.append(attr["href"])


class ProvincePages(unittest.TestCase):
    def test_regional_activity(self):
        for key in ["nbc-part3-fire-protection", "on-esa-20-2", "tor-813-12f"]:
            with self.subTest(key=key):
                html = (root / "out/tasks" / key / "index.html").read_text()
                self.assertIn('class="blockPeople"', html)
                self.assertIn('class="activity-row"', html)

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
                self.assertEqual(page.complete_layers, ["layer-text"])
                self.assertEqual(page.collapsed, ["layer-text"])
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


    def test_no_overview_disc_or_task_switcher(self):
        self.assertNotIn('class="wheel"', (root / "out/provincial/index.html").read_text())
        for page in (root / "out/tasks").glob("*/index.html"):
            self.assertNotIn('class="layerPicker"', page.read_text(), page.parent.name)

    def test_national_code(self):
        hub = (root / "out/provincial/index.html").read_text()
        self.assertLess(hub.index('href="/national-building-code/"'), hub.index('class="provinceCards"'))
        page = Cards()
        page.feed((root / "out/national-building-code/index.html").read_text())
        tasks = json.loads((root / "data/building.json").read_text())["tasks"]
        self.assertEqual(page.links, [
            f"/tasks/{t['id']}/?layer={level}&from=nbc"
            for level in ["text", "rules", "logic", "meaning"]
            for t in tasks if t["scope"] == "base"
        ])

    def test_city_cards(self):
        tasks = json.loads((root / "data/building.json").read_text())["tasks"]
        tasks.append(json.loads((root / "data/toronto-pilot.json").read_text()))
        levels = ["text", "rules", "logic", "meaning"]
        pages = list((root / "out/jurisdictions").glob("*/*/index.html"))
        self.assertEqual({p.parent.name for p in pages},
                         {t["city"] for t in tasks if t["scope"] == "municipal"})
        for path in pages:
            city = path.parent.name
            with self.subTest(city=city):
                page = Cards()
                page.feed(path.read_text())
                keys = [t["id"] for t in tasks
                        if t["scope"] == "municipal" and t["city"] == city]
                self.assertEqual(page.complete_layers, [])
                self.assertEqual(page.collapsed, [])
                self.assertEqual(page.layers, ["layer-" + level for level in levels])
                self.assertCountEqual(page.links, [
                    f"/tasks/{key}/?layer={level}&from=city"
                    for level in levels for key in keys
                ])
                for key in keys:
                    self.assertTrue((root / "out/tasks" / key / "index.html").exists())


if __name__ == "__main__":
    unittest.main()
