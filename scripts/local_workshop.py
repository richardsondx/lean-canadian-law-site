"""Loopback-only contributor preview. No GitHub credentials, external writes or user code execution."""

import hashlib, json, os, re, sqlite3, subprocess, time
from contextlib import closing
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from functools import partial

ROOT = Path(__file__).resolve().parents[1]
DB = Path(
    os.getenv("LAW_PREVIEW_DB", ROOT.parent / "municipal-review" / "workshop.sqlite")
)
BOARD = json.loads((ROOT / "data/building.json").read_text())["tasks"]
PROVINCES = json.loads((ROOT / "data/province-sources.json").read_text())
POINTS = [0, 101, 75, 50]  # federal v2, one prose rule, then a lift and bilingual proof
DAY = 86400
OPS = {">=": "≥", "<=": "≤", ">": ">", "<": "<"}
TOPICS = {
    "nbc-part9-spatial-separation": ("clearance in mm", "dégagement en mm", 900, ">="),
    "nbc-part3-fire-protection": (
        "fire resistance in minutes",
        "résistance au feu en minutes",
        60,
        ">=",
    ),
    "tor-obc-part9-spatial-separation": (
        "clearance in mm",
        "dégagement en mm",
        1200,
        ">=",
    ),
    "tor-obc-part3-inherited": (
        "fire resistance in minutes",
        "résistance au feu en minutes",
        90,
        ">=",
    ),
    "tor-ch363-building-permits": ("notice in hours", "préavis en heures", 48, ">="),
    "tor-zoning-height-setbacks": ("height in metres", "hauteur en mètres", 12, "<="),
    "tor-trees-ch813": ("trunk diameter in cm", "diamètre du tronc en cm", 30, ">"),
    "tor-green-roof-ch492": (
        "green roof percentage",
        "pourcentage de toit vert",
        25,
        ">=",
    ),
    "tor-dc-ch415": ("unit count", "nombre de logements", 5, "<"),
    "van-vbbl-egress": ("exit width in mm", "largeur de sortie en mm", 1100, ">="),
    "van-zoning-density": ("floor area in m²", "surface en m²", 300, "<="),
    "van-trees-9958": ("replacement trees", "arbres de remplacement", 2, ">="),
    "van-energy-step": ("energy use in kWh", "consommation en kWh", 100, "<"),
    "van-heritage": ("building age in years", "âge du bâtiment en années", 50, ">="),
    "ott-zoning-2008-250": ("setback in metres", "retrait en mètres", 4, ">="),
    "ott-building-permits": ("notice in hours", "préavis en heures", 24, ">="),
    "cal-land-use-1p2007": ("height in metres", "hauteur en mètres", 10, "<="),
    "mtl-urban-planning": ("storeys", "étages", 4, "<="),
    "edm-zoning-20001": ("height in metres", "hauteur en mètres", 14, "<"),
}
for j in PROVINCES:
    TOPICS[j["id"]] = (
        ("notice in days", "préavis en jours", 14, ">=")
        if j["kind"] in ("acts", "html")
        else ("filing time in days", "délai de dépôt en jours", 30, "<=")
    )
assert all(t["id"] in TOPICS for t in BOARD)


def fixture(key):
    en, fr, k, op = TOPICS[key]
    a, b = {
        ">=": ("at least", "au moins"),
        "<=": ("at most", "au plus"),
        ">": ("more than", "plus de"),
        "<": ("less than", "moins de"),
    }[op]
    source = {
        "en": f"{en.capitalize()} must be {a} {k}.",
        "fr": f"{fr.capitalize()} doit être de {b} {k}.",
        "ref": "DEMO/" + key + "/1",
        "limit": k,
        "op": op,
    }
    source["hash"] = hashlib.sha256(
        json.dumps(source, sort_keys=True).encode()
    ).hexdigest()
    return source


def expression(value):
    m = re.fullmatch(r"n\s*(>=|<=|>|<|≥|≤)\s*([0-9]{1,6})", value.strip())
    if not m:
        return None
    return f"n {OPS.get(m[1], m[1])} {int(m[2])}"


def judge(key, stage, draft, prior):
    f = fixture(key)
    k, op = f["limit"], f["op"]
    if stage == 0:
        ok = draft.strip() == f["ref"]
        return {
            "ok": ok,
            "code": "citation" if not ok else "source",
            "proof": f["hash"],
        }
    if stage == 3:
        if not re.fullmatch("[01]{3}", draft):
            return {"ok": False, "code": "format"}
        expected = "".join(
            str(int({">=": n >= k, "<=": n <= k, ">": n > k, "<": n < k}[op]))
            for n in [k - 1, k, k + 1]
        )
        if draft != expected:
            return {
                "ok": False,
                "code": "boundary",
                "proof": str(
                    next(k + i - 1 for i in range(3) if draft[i] != expected[i])
                ),
            }
        candidate = expression(prior[2]["draft"])
    else:
        candidate = expression(draft)
        if not candidate:
            return {"ok": False, "code": "format"}
    # Never pass user text to Lean. Only whitelisted symbols and bounded Nat literals.
    reference = expression(prior[1]["draft"]) if stage >= 2 else f"n {OPS[op]} {k}"
    if stage == 1 and candidate != reference:
        return {"ok": False, "code": "operator"}
    proof = f"""def submitted (n : Nat) : Prop := {candidate}
theorem agrees (n : Nat) : submitted n ↔ {reference} := by
  unfold submitted
  omega
"""
    if stage == 3:
        # Decode the two controlled-language fixture sentences independently.
        def decode(sentence, phrases):
            for phrase, sign in phrases.items():
                match = re.search(phrase + r" ([0-9]+)\.$", sentence)
                if match:
                    return f"n {sign} {int(match[1])}"
            raise RuntimeError("source")

        english = decode(
            f["en"],
            {"at least": "≥", "at most": "≤", "more than": ">", "less than": "<"},
        )
        french = decode(
            f["fr"], {"au moins": "≥", "au plus": "≤", "plus de": ">", "moins de": "<"}
        )
        proof += f"""def french (n : Nat) : Prop := {french}
def english (n : Nat) : Prop := {english}
theorem bilingual (n : Nat) : (submitted n ↔ french n) ∧ (submitted n ↔ english n) := by
  unfold submitted french english
  omega
"""
        for n, bit in zip([k - 1, k, k + 1], draft):
            proof += f"example : {'' if bit == '1' else '¬ '}submitted {n} := by unfold submitted; decide\n"
    result = subprocess.run(
        ["lean", "+leanprover/lean4:v4.23.0", "--stdin"],
        input=proof,
        text=True,
        capture_output=True,
        timeout=20,
        cwd=ROOT,
    )
    if result.returncode and "omega could not prove" not in result.stdout:
        raise RuntimeError("kernel")
    return {
        "ok": not result.returncode,
        "code": "kernel" if not result.returncode else "mismatch",
        "proof": proof,
    }


def guard(condition, code="stale"):
    if not condition:
        raise ValueError(code)


def update(state, req, now):
    for key, row in list(state["work"].items()):
        if row["expires"] <= now:
            del state["work"][key]
    action = req.get("action")
    if action == "read":
        return
    guard(req.get("version") == state["version"])
    state["version"] += 1
    if action == "reset":
        state.update(work={}, history=[], merged={})
        return
    key = req.get("key")
    guard(isinstance(key, str) and key in TOPICS)
    stage = len(state["merged"].get(key, []))
    guard(stage < 4)
    row = state["work"].get(key)
    name = req.get("name", "")
    guard(isinstance(name, str) and re.fullmatch(r"[a-zA-Z0-9_-]{1,32}", name), "name")
    if action == "claim":
        guard(not row)
        if stage in (1, 2):
            guard(
                sum(
                    r["stage"] == stage and r["name"].lower() == name.lower()
                    for r in state["work"].values()
                )
                < 2,
                "limit",
            )
        row = {
            "hash": fixture(key)["hash"],
            "name": name,
            "stage": stage,
            "start": now,
            "expires": now + 2 * DAY,
            "status": "claimed",
            "revision": 0,
            "draft": "",
        }
        state["work"][key] = row
    else:
        guard(row and name == row["name"])
        if action != "release":
            guard(row["hash"] == fixture(key)["hash"])
        if action == "release":
            del state["work"][key]
        elif action == "submit":
            guard(row["status"] in ("claimed", "changes"))
            draft = req.get("draft")
            guard(isinstance(draft, str) and 0 < len(draft.strip()) <= 300, "format")
            row.update(draft=draft, status="submitted", revision=row["revision"] + 1)
            row.pop("result", None)
        elif action == "judge":
            guard(row["status"] == "submitted")
            result = judge(key, stage, row["draft"], state["merged"].get(key, []))
            row.update(result=result, status="accepted" if result["ok"] else "changes")
        elif action == "merge":
            guard(row["status"] == "accepted" and row["result"]["ok"])
            state["merged"].setdefault(key, []).append(
                dict(row, points=POINTS[stage], mergedAt=now)
            )
            del state["work"][key]
        else:
            raise ValueError("stale")
        if action in ("submit", "judge"):
            row["expires"] = min(now + 2 * DAY, row["start"] + 14 * DAY)
    state["history"].append({"key": key, "action": action, "at": now, "row": dict(row)})


class Handler(SimpleHTTPRequestHandler):
    def do_GET(self):
        # Mirror the static host's contributor rewrite for live-only profiles.
        path = self.path.split("?", 1)[0]
        if re.fullmatch(r"/a/[a-zA-Z0-9-]{1,39}/?", path) and not (ROOT / "out" / path.strip("/") / "index.html").is_file():
            self.path = "/a/live/index.html"
        super().do_GET()

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def reply(self, value, status=200):
        data = json.dumps(value).encode()
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def do_POST(self):
        port = self.server.server_port
        host = self.headers.get("Host")
        if (
            self.path not in ("/api/workshop", "/api/blocks")
            or host not in (f"127.0.0.1:{port}", f"localhost:{port}")
            or self.headers.get("Origin") != "http://" + host
            or self.headers.get_content_type() != "application/json"
        ):
            return self.reply({"error": "origin"}, 403)
        try:
            length = int(self.headers.get("Content-Length", 0))
            guard(0 < length < 4096)
            req = json.loads(self.rfile.read(length))
            guard(isinstance(req, dict))
            if self.path == "/api/blocks":
                import sys

                sys.path.insert(0, str(ROOT / "scripts")) if str(
                    ROOT / "scripts"
                ) not in sys.path else None
                import ontario, building_gates

                with closing(sqlite3.connect(DB, timeout=30)) as db, db:
                    db.execute("BEGIN IMMEDIATE")
                    result = building_gates.run(db, req, ACCOUNT, ontario.run)
                return self.reply(result)
            token = req.get("token")
            guard(isinstance(token, str) and re.fullmatch("[a-f0-9-]{36}", token))
            with closing(sqlite3.connect(DB, timeout=30)) as db, db:
                db.execute("BEGIN IMMEDIATE")
                record = db.execute(
                    "SELECT body FROM sessions WHERE id=?", (token,)
                ).fetchone()
                state = (
                    json.loads(record[0])
                    if record
                    else dict(version=0, work={}, merged={}, history=[])
                )
                update(state, req, int(time.time()))
                if req["action"] != "read":
                    db.execute(
                        "INSERT OR REPLACE INTO sessions VALUES (?,?)",
                        (token, json.dumps(state)),
                    )
            self.reply(dict(state, sources={k: fixture(k) for k in TOPICS}))
        except (ValueError, TypeError) as exc:
            self.reply({"error": str(exc)}, 409)
        except (RuntimeError, OSError, subprocess.SubprocessError, sqlite3.Error):
            self.reply({"error": "unavailable"}, 503)


if __name__ == "__main__":
    import sys
    sys.path.insert(0, str(ROOT / "scripts"))
    from local_identity import host_account
    ACCOUNT = host_account() if os.getenv("LAW_HOST_ACCOUNT") == "1" else None
    DB.parent.mkdir(parents=True, exist_ok=True)
    with closing(sqlite3.connect(DB)) as db:
        db.execute(
            "CREATE TABLE IF NOT EXISTS sessions(id TEXT PRIMARY KEY, body TEXT)"
        )
    ThreadingHTTPServer.request_queue_size = 128
    ThreadingHTTPServer(
        ("127.0.0.1", int(os.getenv("PORT", "4178"))),
        partial(Handler, directory=str(ROOT / "out")),
    ).serve_forever()
