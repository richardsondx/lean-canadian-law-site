"""Single local integration branch. Accepted Git ancestry is the points ledger."""

from functools import partial
import toronto
import hashlib, json, os, re, subprocess, tempfile, time
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
repo = ROOT.parent / "provincial-repos/lean-ontario-law"
branch = "refs/heads/local-reviewed" + os.getenv("REVIEW_SUFFIX", "")
base = "refs/heads/local-contributions"
layers = ["rules", "logic", "meaning"]
weights = json.loads((ROOT / "data/regional-scoring.json").read_text())["weights"]
awards = [weights["newBlock"] + weights["perRule"], weights["liftBlock"], weights["bilingualProof"]]
(source,) = [
    row
    for row in json.loads((ROOT / "data/regional-blocks.json").read_text())
    if row["id"] == "on-esa-20-2"
]


def check(condition, why):
    if not condition:
        raise ValueError(why)


def git(*args, data=None, env=None, cwd=repo):
    return subprocess.run(
        ["git", *args],
        cwd=cwd,
        env=env,
        input=data,
        text=True,
        capture_output=True,
        timeout=15,
        check=True,
    ).stdout.strip()


def commit(parent, name, level, body, git, prefix, title):
    with tempfile.TemporaryDirectory() as tmp:
        env = dict(
            os.environ,
            GIT_INDEX_FILE=tmp + "/index",
            GIT_AUTHOR_NAME=name,
            GIT_AUTHOR_EMAIL=name + "@localhost",
            GIT_COMMITTER_NAME="Local review",
            GIT_COMMITTER_EMAIL="review@localhost",
        )
        git("read-tree", parent, env=env)
        blob = git("hash-object", "-w", "--stdin", data=body)
        git(
            "update-index",
            "--add",
            "--cacheinfo",
            "100644," + blob + "," + prefix + level.title() + ".lean",
            env=env,
        )
        tree = git("write-tree", env=env)
        sha = git(
            "commit-tree", tree, "-p", parent, "-m", title + level, env=env
        )
        git("update-ref", "refs/submissions/" + sha, sha)
        return sha


def candidate(level, answer, prior):
    # Two positive, non-overlapping breaks in one five-hour window for a covered worker.
    m = re.fullmatch(r"(agreement|always) (>=|>) ([0-9]{1,3})", answer)
    check(m, "Use agreement >= 30 or a comparison in that format")
    test = "agreed = true ∧ " if m[1] == "agreement" else ""
    op = "≥" if m[2] == ">=" else ">"
    n = int(m[3])
    predicate = f"{test}a + b {op} {n}"
    target = {"rules": "sourceEN", "logic": "rules", "meaning": "logic"}[level]
    body = (
        prior
        or """-- Employment Standards Act, 2000 s. 20(2), scoped to one eligible window.
-- Each duration represents an actual period. Agreement may be oral or written.
def sourceEN (agreed : Bool) (a b : Nat) : Prop := agreed = true ∧ 30 ≤ a + b
def sourceFR (agreed : Bool) (a b : Nat) : Prop := b + a ≥ 30 ∧ agreed = true
"""
    )
    body += f"""def {level} (agreed : Bool) (a b : Nat) : Prop := {predicate}
theorem {level}_matches (agreed : Bool) (a b : Nat) (ha : 0 < a) (hb : 0 < b) (hw : a+b ≤ 300) :
    {level} agreed a b ↔ {target} agreed a b := by
  unfold {level} {target}
  cases agreed <;> simp <;> omega
"""
    if level == "meaning":
        body += """
theorem paired (agreed : Bool) (a b : Nat) : meaning agreed a b ↔ sourceFR agreed a b := by
  unfold meaning sourceFR
  cases agreed <;> simp <;> omega
"""
    return body


def run(db, q, account=None):
    task = q.get("id", source["id"])
    check(task in (source["id"], toronto.task), "Unknown task")
    return review(db, q, task == toronto.task, account)


def review(db, q, city, account):
    cwd = toronto.repo if city else repo
    command = partial(git, cwd=cwd)
    prefix = "TorontoLaw/Ch813F" if city else "OnLaw/ESA20"
    title = "Toronto 813-12F " if city else "ESA 20(2) "
    record_id = 2 if city else 1
    task = toronto.task if city else source["id"]
    points = [awards[0], awards[1], 0] if city else awards

    action = q.get("action")
    now = int(time.time())
    db.execute("CREATE TABLE IF NOT EXISTS pilot(id INTEGER PRIMARY KEY,body TEXT)")
    db.execute(
        "CREATE TABLE IF NOT EXISTS accepted(sha TEXT PRIMARY KEY,base TEXT,layer TEXT)"
    )
    db.execute("CREATE TABLE IF NOT EXISTS review_accounts(sha TEXT PRIMARY KEY, account TEXT NOT NULL)")
    record = db.execute("SELECT body FROM pilot WHERE id=?", (record_id,)).fetchone()
    work = json.loads(record[0]) if record else None
    start = command("rev-parse", base)
    ref = command("for-each-ref", "--format=%(objectname)", branch)
    head = ref or start
    if city:
        toronto.verify(head)
    merged = []
    for i, sha in enumerate(
        command("rev-list", "--reverse", start + ".." + head).splitlines()
    ):
        check(
            i < 3 and command("log", "-1", "--format=%s", sha) == title + layers[i],
            "Unexpected integration history",
        )
        check(
            db.execute(
                "SELECT 1 FROM accepted WHERE sha=? AND base=? AND layer=?",
                (sha, start, layers[i]),
            ).fetchone(),
            "Missing local review receipt",
        )
        identity = db.execute("SELECT account FROM review_accounts WHERE sha=?", (sha,)).fetchone()
        merged.append(
            dict(
                account=json.loads(identity[0]) if identity else None,
                name=command("log", "-1", "--format=%an", sha),
                date=command("log", "-1", "--format=%cI", sha),
                sha=sha,
                layer=layers[i],
                rules=int(i == 0),
                points=points[i],
            )
        )
    if work and (work["expires"] <= now or work.get("sha") == head):
        work = None
    level = layers[len(merged)] if len(merged) < 3 else None
    if action != "read":
        # Only an explicit @me can use the signed-in host. Ignore client profile fields.
        identity = account if q.get("name") == "@me" else None
        if q.get("name") == "@me":
            check(identity, "GitHub host account unavailable")
        name = identity["login"] if identity else q.get("name")
        check(
            isinstance(name, str) and re.fullmatch("[a-zA-Z0-9_-]{1,39}", name),
            "Enter a local alias",
        )
        check(
            level and q.get("layer") == level and q.get("id") == task,
            "Layer unavailable",
        )
        if not city:
            check(
                hashlib.sha256(
                    (command("show", head + ":docs/esa-20-2.json") + "\n").encode()
                ).hexdigest()
                == source["sha256"],
                "Source changed",
            )
        if action == "claim":
            check(not work, "Already claimed")
            work = dict(
                name=name,
                account=identity,
                parent=head,
                start=now,
                expires=now + 172800,
                status="claimed",
            )
        else:
            check(
                work and work["name"] == name and work["parent"] == head
                and work.get("account") == identity,
                "Claim missing, expired or stale",
            )
            if action == "release":
                work = None
            elif action == "submit":
                prior = (
                    command(
                        "show",
                        head + ":" + prefix + merged[-1]["layer"].title() + ".lean",
                    )
                    + "\n"
                    if merged
                    else ""
                )
                check(isinstance(q.get("answer"), str), "Missing answer")
                body = (toronto.candidate if city else candidate)(level, q.get("answer", "").strip(), prior)
                work.update(
                    status="submitted",
                    sha=commit(head, name, level, body, command, prefix, title),
                    feedback="",
                    answer=q["answer"],
                )
            elif action == "judge":
                check(work["status"] == "submitted", "Submit first")
                sha = work["sha"]
                body = command("show", sha + ":" + prefix + level.title() + ".lean")
                result = subprocess.run(
                    ["lean", "--stdin"],
                    input=body,
                    text=True,
                    capture_output=True,
                    cwd=cwd,
                    timeout=20,
                )
                ok = result.returncode == 0 and "sorry" not in result.stdout
                work.update(
                    status="passed" if ok else "revise",
                    feedback="Lean 4.23 proved equivalence over the scoped inputs."
                    if ok
                    else "Proof failed. Check A–E, mixed stems and 299/300/301 mm." if city else "Proof failed. Check agreement and the 29, 30 and 31 minute boundaries.\n"
                    + result.stdout[:360],
                )
            elif action == "merge":
                check(
                    work["status"] == "passed"
                    and command("rev-parse", work["sha"] + "^") == head,
                    "No passing revision",
                )
                db.execute(
                    "INSERT OR IGNORE INTO accepted VALUES(?,?,?)",
                    (work["sha"], start, level),
                )
                if identity:
                    db.execute("INSERT INTO review_accounts VALUES(?,?)",
                               (work["sha"], json.dumps(identity)))
                command("update-ref", branch, work["sha"], ref or "0" * 40)
                db.execute("DELETE FROM pilot WHERE id=?", (record_id,))
                return review(db, {"action": "read"}, city, account)
            else:
                raise ValueError("Unknown action")
            if work:
                work["expires"] = min(now + 172800, work["start"] + 14 * 86400)
        db.execute("INSERT OR REPLACE INTO pilot VALUES(?,?)", (record_id, json.dumps(work)))
    return dict(
        account=account, work=work, merged=merged, level=level, head=head, id=task, source=toronto.digest if city else source["sha256"]
    )
