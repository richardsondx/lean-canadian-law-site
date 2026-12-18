"""Local English-only reading of Toronto Municipal Code § 813-12F."""
import hashlib, json, re, subprocess
from pathlib import Path

repo = Path(__file__).resolve().parents[2] / "municipal-repos/lean-toronto-law"
task = "tor-813-12f"
manifest = "docs/813-12f.json"
digest = "24729f808abb6b9a6cae35447fd0b5a53e566578eb40b16e83e507c97848b96d"


def verify(head):
    def read(path):
        return subprocess.check_output(["git", "show", head + ":" + path], cwd=repo, timeout=10)
    record = read(manifest)
    if hashlib.sha256(record).hexdigest() != digest:
        raise ValueError("Toronto source record changed")
    pdf = read("docs/813.pdf")
    if hashlib.sha256(pdf).hexdigest() != json.loads(record)["sha256"]:
        raise ValueError("Toronto by-law edition changed")


def candidate(level, answer, prior):
    match = re.fullmatch(r"(fallback|always) (any|all) (>=|>) ([0-9]{1,5})", answer)
    if not match:
        raise ValueError("Expected fallback or always, any or all, >= or > and a threshold in mm")
    mode, quantifier, op, mm = match.groups()
    guard = "prior = false ∧ " if mode == "fallback" else ""
    quant = "∃" if quantifier == "any" else "∀"
    comparison = "≥" if op == ">=" else ">"
    target = dict(rules="clauseF", logic="rules", meaning="logic")[level]
    body = prior or """-- Toronto § 813-12F only. See docs/813-12f.json for model limitations.
def clauseF (prior : Bool) (stems : List Nat) : Prop :=
  prior = false ∧ ∃ d ∈ stems, 30 * 10 ≤ d
"""
    body += f"""def {level} (prior : Bool) (stems : List Nat) : Prop :=
  {guard}{quant} d ∈ stems, d {comparison} {int(mm)}
theorem {level}_matches (prior : Bool) (stems : List Nat) :
    {level} prior stems ↔ {target} prior stems := by rfl
"""
    if level == "meaning":
        body += """theorem reading (prior : Bool) (stems : List Nat) :
    meaning prior stems ↔ clauseF prior stems := by rfl
example : meaning false [299, 300] := by
  exact ⟨rfl, 300, by simp, by decide⟩
example : ¬ meaning true [301] := by simp [meaning]
example : ¬ meaning false [299] := by simp [meaning]
"""
    return body
