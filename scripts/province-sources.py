"""Normalize public counts by instrument group. Keep missing evidence null."""

import base64, json, subprocess
from pathlib import Path

root = Path(__file__).resolve().parents[1] / "data"
rows = []
for j in json.loads((root / "jurisdictions.json").read_text())["jurisdictions"][1:11]:
    slug = j["slug"]
    counts = {}
    sha = None
    if j["status"] != "Permission needed":
        response = json.loads(
            subprocess.check_output(
                [
                    "gh",
                    "api",
                    f"repos/richardsondx/{j['repo']}/contents/results/counts.json",
                ]
            )
        )
        sha = response["sha"]
        data = json.loads(base64.b64decode(response["content"]))
        counts = data.get("instruments", {})
    groups = []
    if "en-statutes" in counts or "en-acts" in counts:
        for lang in ["en", "fr"]:
            groups.extend(
                [
                    (
                        lang.upper() + "-A",
                        "acts",
                        counts.get(lang + "-acts", counts.get(lang + "-statutes")),
                    ),
                    (
                        lang.upper() + "-R",
                        "regs",
                        counts.get(lang + "-regs", counts.get(lang + "-regulations")),
                    ),
                ]
            )
    elif slug == "nova-scotia":
        groups = [
            ("HTML", "html", data["instruments_from_html"]),
            ("PDF", "pdf", data["instruments_from_pdf"]),
        ]
    else:
        groups = [
            ("ACT", "acts", counts.get("acts")),
            ("REG", "regs", counts.get("regs", counts.get("regulations"))),
        ]
    for i, (code, kind, total) in enumerate(groups):
        rows.append(
            dict(
                id=slug if i == 0 else slug + "-" + code.lower(),
                slug=slug,
                repo=j["repo"],
                code=code,
                kind=kind,
                total=total,
                blob=sha,
            )
        )
(root / "province-sources.json").write_text(json.dumps(rows, indent=2) + "\n")
