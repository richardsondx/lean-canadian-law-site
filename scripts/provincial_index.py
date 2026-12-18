"""Extract structural evidence only from pinned local Lean shards."""

from pathlib import Path
import json, re, subprocess, hashlib

root = Path(__file__).resolve().parents[1]


def read(p):
    return json.loads(p.read_text())


def save(p, x):
    p.parent.mkdir(exist_ok=True, parents=True)
    p.write_text(json.dumps(x, ensure_ascii=False, separators=(",", ":")) + "\n")


def extract(pilot):
    slug = pilot["slug"]
    repo = root.parent / "provincial-repos" / pilot["repo"]
    counts = json.loads(
        subprocess.check_output(
            ["git", "show", pilot["revision"] + ":results/counts.json"], cwd=repo
        )
    )
    subprocess.run(
        ["git", "diff", "--exit-code", pilot["revision"], "--", "Gen"],
        cwd=repo,
        check=True,
        stdout=subprocess.DEVNULL,
    )
    records = {}
    for shard in sorted((repo / "Gen").glob("*.lean")):
        lang = "fr" if shard.name.startswith("fr-") else "en"
        parts = {}
        for item in re.split(r"(?m)^def instr_?(?=\d)", shard.read_text())[1:]:
            ident = item.split("_", 1)[0].split(" ", 1)[0]
            parts.setdefault(ident, []).extend(
                re.findall(r'ctx := "([^"]*)", label := "([^"]*)"', item)
            )
            m = re.search(
                r'chapter := "([^"]*)",?\s+title := "((?:[^"\\]|\\.)*)"', item
            )
            if not m:
                continue
            code, title = m.groups()
            code = code.replace("loi/", "statute/").replace("reglement/", "regulation/")
            key = code
            if not code or lang in records.get(key, {}):
                key += " #" + ident
            entry = records.setdefault(key, dict(code=code))
            sections = parts.pop(ident)
            entry[lang] = dict(
                title=title.replace('\\"', '"'),
                file="Gen/" + shard.name,
                sections=[v if c == "body" else c + ":" + v for c, v in sections],
            )
        assert not any(parts.values()), shard
    total = sum(
        len(r[l]["sections"]) for r in records.values() for l in ["en", "fr"] if l in r
    )
    expected = (
        counts["sections"]
        + counts.get("groupIdentities", 0)
        + counts.get("ruleIdentities", 0)
    )
    print(slug, len(records), total, expected, flush=True)
    assert total == expected
    for r in records.values():
        n = max(len(r[l]["sections"]) for l in ["en", "fr"] if l in r)
        r["review"] = (
            "check-identities"
            if slug == "manitoba" and n > 12
            else "split-decision"
            if n > 12
            else "estimates"
            if n
            else "no-sections"
        )
    save(root / "public/indices" / (slug + ".json"), list(records.values()))
    return records


# Whole-instrument scoping shortlist. Never split at an arbitrary row boundary.
shortlist = {
    "ontario": "regulation/010287|regulation/020278|regulation/240163|statute/90o02|regulation/020371|regulation/060552|regulation/050522",
    "alberta": "Regs/2024_005|Regs/2015_032|Regs/2007_119|Regs/1999_173|Regs/1994_242|Regs/2004_189|Regs/2004_191|Acts/L05",
    "british-columbia": "25024|96117|96311|96337|105_2022|264_84|133_2016|248_2024|249_2024|133_2023|357_2005",
    "manitoba": "C221|O8|4/2021|73/2010|78/2023|79/2023|80/2023|82/2023|121/2013|208/2014",
    "new-brunswick": "2014, c.126|2005-18|2020-20|2020-52|2021-3|84-86",
    "nova-scotia": "R.S., c. 45|R.S., c. 212|2021, c. 22|R.S., c. 305|R.S., c. 353|N.S. Reg. 197/2019",
    "saskatchewan": "I-2.01 Reg 5|P-37.1 Reg 16|T-20.2 Reg 1|F-8.001 Reg 27",
}
if __name__ == "__main__":
    proposals = []
    for p in read(root / "data/regional-blocks.json"):
        rows = extract(p)
        scopes = []
        for code in shortlist[p["slug"]].split("|"):
            r = rows[code]
            en = r["en"]
            langs = [l for l in ["en", "fr"] if l in r]
            key = p["id"][:2] + "-" + re.sub("[^a-z0-9]+", "-", code.lower())
            chapters = {l: r[l]["sections"] for l in langs}
            n = max(map(len, chapters.values()))
            assert 0 < n <= 12, (key, n)
            scope = dict(
                id=key,
                revision=p["revision"],
                instrument=code,
                sections=chapters,
                estimatedRules=None,
                definitionClosure=None,
                status="needs-reading",
                evidence={l: r[l]["file"] for l in langs},
            )
            scopes.append(scope)
            label = (
                code.replace("regulation/", "")
                .replace("statute/", "")
                .replace("Regs/", "")
                .replace("N.S. Reg. ", "")
                .replace("R.S., c. ", "c.")
            )
            title = en["title"]
            if title.isupper():
                title = title.capitalize()
            proposals.append(
                dict(
                    p,
                    id=key,
                    title=title,
                    code=label,
                    anchor=code,
                    file=en["file"],
                    languages=langs,
                    sha256=hashlib.sha256(
                        json.dumps(scope, sort_keys=True).encode()
                    ).hexdigest(),
                    review=f"{code} · Whole instrument · {', '.join(en['sections'])}. Check references, exceptions and all definitions before estimating rule count and definition closure. Steward review is pending.",
                )
            )
        repo = root.parent / "provincial-repos" / p["repo"]
        (repo / "docs/scope-review.json").write_text(
            json.dumps(scopes, ensure_ascii=False, indent=2) + "\n"
        )
    save(root / "data/regional-scopes.json", proposals)
