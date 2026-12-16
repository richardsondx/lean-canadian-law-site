"""Bake a matched core release. Standalone site builds use this checked-in export."""
import csv
import json
import sys
from pathlib import Path

site = Path(__file__).resolve().parents[1]
core = Path(sys.argv[1]) if len(sys.argv) > 1 else site.parent / "lean-canadian-law"


def read(name):
    return json.loads((core / name).read_text())


def rows(name):
    with (core / "results" / (name + ".csv")).open() as source:
        return list(csv.reader(source))[1:]


history = read("results/law-history.json")
history["events"] = read("docs/law-events.json")
history["historical"] = rows("historical-differences")
counts = read("results/counts.json")
audit = [rows(name) for name in ("faults-internal", "divergences", "duplicates")]
if len(audit[1]) != counts["divergences"] or len(history["historical"]) != counts["historicalDifferences"]:
    raise ValueError("Mismatched audit release")
if history["baseline"] != (core / "docs/source-commit.txt").read_text().strip():
    raise ValueError("Regenerate law history for the selected source commit")
for name, data in (("law-dates", history), ("audit", audit)):
    (site / "data" / (name + ".json")).write_text(json.dumps(data, ensure_ascii=False, indent=1))

# Keep the downloadable findings aligned with the rendered audit snapshot.
(site / "public/divergences.csv").write_bytes((core / "results/divergences.csv").read_bytes())
