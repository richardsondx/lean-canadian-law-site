"""Loopback challenge. Recompute eligibility inside the same transaction as a claim."""
from pathlib import Path
import hashlib, json, time
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parents[1]
BOARD = json.loads((ROOT / "data/building.json").read_text())["tasks"]
CITIES = json.loads((ROOT / "data/building-cities.json").read_text())
PILOT = json.loads((ROOT / "data/toronto-pilot.json").read_text())
# Indexed text retains its attribution. Verify the scope before opening Rules.
# The ESA pilot has its own Git-backed acceptance ledger.
PROVINCIAL = [dict(t, layer=1, holder=None)
              for name in ("regional-blocks", "regional-scopes")
              for t in json.loads((ROOT / f"data/{name}.json").read_text())
              if t["id"] != "on-esa-20-2"]
TASKS = {t["id"]: t for t in BOARD + PROVINCIAL}
LEVELS = ("text", "rules", "logic", "meaning")


def require(ok, message):
    if not ok:
        raise ValueError(message)


def groups(city):
    local = [t for t in BOARD if t["scope"] == "municipal" and t["city"] == city]
    return [
        [t for t in BOARD if t["scope"] == "base"],
        [t for t in BOARD if t["scope"] == CITIES[city]],
        *[[t for t in local if t["layer"] == n] for n in range(2, 6)],
    ]


def snapshot(db):
    db.execute("CREATE TABLE IF NOT EXISTS challenge(task TEXT, level TEXT, entry TEXT, PRIMARY KEY(task,level))")
    records = {(t,l): json.loads(e) for t,l,e in db.execute("SELECT task,level,entry FROM challenge")}
    result = {}
    now = time.time()
    for task in sorted(BOARD + PROVINCIAL + [PILOT], key=lambda t: t["layer"]):
        key, stage = task["id"], task["layer"]
        blockers = []
        # Provincial and local code reviews can run in parallel after the national base.
        needed = [] if stage == 1 else groups(task["city"])[:1 if stage == 2 else stage]
        for index, group in enumerate(needed):
            if not group:
                blockers.append("missing-" + str(index))
            for prior in group:
                info = result[prior["id"]]
                if len(info["accepted"]) != 4 or info["blockers"]:
                    blockers.append(prior["id"])
        accepted, work = [], None
        for level in LEVELS:
            entry = records.get((key, level))
            if not entry:
                break
            if entry.get("reviewer"):
                accepted.append(entry)
            else:
                if entry.get("digest") or entry["expires"] > now:
                    work = entry
                break
        result[key] = dict(blockers=blockers, accepted=accepted, work=work,
                           next=LEVELS[len(accepted)] if len(accepted)<4 and not blockers else None)
    return result


def run(db, q, account, pilot_run):
    key = q.get("id")
    action = q.get("action")
    gates = snapshot(db)
    if key not in TASKS:
        if key == PILOT["id"] and action == "claim":
            require(not gates[key]["blockers"], "Building prerequisites incomplete")
        result = pilot_run(db, q, account=account)
        if key == PILOT["id"] and gates[key]["blockers"] and not result["work"]:
            result["level"] = None
        return dict(result, gates=gates)
    gate = gates[key]
    work = gate["work"]
    if action != "read":
        require(account and q.get("name") == "@me", "Use your GitHub account")
        level = q.get("layer")
        require(level in LEVELS and (work["layer"] if work else gate["next"]) == level, "Prerequisite incomplete")
        if action == "claim":
            require(TASKS[key]["holder"] != account["login"], "Choose an independent reviewer")
            require(not work, "Already claimed")
            work = dict(account=account, name=account["login"], layer=level,
                        expires=int(time.time())+172800, status="claimed")
        else:
            require(work and work["account"]["id"] == account["id"], "Claim required")
            if action == "release":
                work = None
            elif action == "submit":
                answer = q.get("answer")
                require(isinstance(answer,str) and len(answer)<=1600, "Invalid evidence")
                url, _, note = answer.strip().partition("\n")
                require(urlparse(url).scheme=="https" and urlparse(url).hostname and len(note.strip())>=20,
                        "Provide an HTTPS evidence link, then a new line with the edition, citation and review findings.")
                digest = hashlib.sha256(json.dumps([key,level,account["id"],answer]).encode()).hexdigest()
                work.update(status="submitted",answer=answer,digest=digest)
            else:
                raise ValueError("Only independent local review can accept evidence")
        if work:
            db.execute("INSERT OR REPLACE INTO challenge VALUES(?,?,?)",(key,level,json.dumps(work)))
        else:
            db.execute("DELETE FROM challenge WHERE task=? AND level=?",(key,level))
        gates = snapshot(db)
        gate = gates[key]
    return dict(id=key, account=account, gates=gates, level=gate["next"],
                work=gate["work"], merged=[])


def accept(db,key,level,digest,reviewer,rules=None):
    gate=snapshot(db)[key]
    entry=gate["work"]
    require(entry and entry["layer"]==level and entry.get("digest")==digest and digest, "Stale review")
    require(reviewer and reviewer["id"]!=entry["account"]["id"], "Independent reviewer required")
    require((level=="rules" and type(rules) is int and rules>0) or
            (level!="rules" and rules is None), "Only Rules requires a positive rule count")
    require(TASKS[key]["holder"] != reviewer["login"], "A draft holder cannot approve their own work")
    entry.update(reviewer=reviewer,rules=rules or 0, status="accepted")
    db.execute("UPDATE challenge SET entry=? WHERE task=? AND level=?",(json.dumps(entry),key,level))


if __name__ == "__main__":
    import argparse, sqlite3
    from local_identity import host_account
    from local_workshop import DB
    parser=argparse.ArgumentParser(description="Record an independent review of the exact submitted evidence")
    parser.add_argument("task",choices=TASKS)
    parser.add_argument("level",choices=LEVELS)
    parser.add_argument("digest")
    parser.add_argument("--rules",type=int)
    args=parser.parse_args()
    reviewer=host_account()
    with sqlite3.connect(DB) as db:
        db.execute("BEGIN IMMEDIATE")
        accept(db,args.task,args.level,args.digest,reviewer,args.rules)
        print("Accepted",args.task,args.level)
