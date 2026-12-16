import LawLib.Deontic.KD

/- 45-1 C-22. Each query isolates a single textual requirement.
Sources: Commons June 18 cll 24–25, 41; House Journals 178 (Dec 3)
amendments 1, 2, 3, 4(c), 4(d)(i)-(vi); Senate Debates 114 (Dec 14).
No conclusion about authority outside that requirement.
-/
open LawLib.Deontic.KD
inductive Stage where | commons | senate | agreed
  deriving DecidableEq
def stages := [Stage.commons, .senate, .agreed]

-- A world is a possible completion of the stated facts. The accessible
-- worlds are completions satisfying the selected fragment alone.
def alternatives (allowed event : Nat → Bool) : Query :=
  ⟨⟨[0,1,2,3], fun _ w => allowed w⟩, 0, event⟩

-- Cl 25, Form 5.0052. Worlds encode the fields named by the template:
-- bit 0 = name, bit 1 = address. Both held, related. Name always specified.
-- The June template says all. This is NOT the rule in s 487.0142(1)(a).
def form (alsoAddress : Bool) (stage : Stage) :=
  alternatives (fun w => w == (if stage == .commons || alsoAddress then 3 else 1))
    (fun w => w >= 2)

-- Proposed s 8.1(1) before a ministerial order. Bit 0 = consult.
def consultation (requested : Bool) (stage : Stage) :=
  alternatives (fun w => stage == .commons || !requested || w % 2 == 1)
    (fun w => w % 2 == 1)

-- Proposed s 7(1.1)-(1.3). Bit 0 = assess, bit 1 = include provisions.
def disclosure (appropriate : Bool) (stage : Stage) :=
  alternatives (fun w => stage == .commons ||
    (w % 2 == 1 && (!appropriate || w >= 2))) (fun w => w >= 2)

-- Senate cl 38.1. Bit 0 = table the annual report. Assumes annual window.
def reporting (bothInForce : Bool) (stage : Stage) :=
  alternatives (fun w => stage != .senate || !bothInForce || w % 2 == 1)
    (fun w => w % 2 == 1)

-- Proposed s 7(3). Assume listed factors considered, and the whole order
-- judged necessary and proportionate. Only the separate assessment varies.
-- Bit 0 = withhold the order. Does this express test require withholding?
def proportionality (eachPasses : Bool) (stage : Stage) :=
  alternatives (fun w => stage != .senate || eachPasses || w % 2 == 1)
    (fun w => w % 2 == 1)

def scenarios := [form, consultation, disclosure, reporting, proportionality]
def queries := scenarios.flatMap fun rule =>
  [false,true].flatMap fun input => stages.map (rule input)
theorem all_valid : queries.all valid = true := by decide
theorem checked (q : Query) (h : q ∈ queries) : valid q = true ∧ (holds q ↔ check q = true) :=
  ⟨List.all_eq_true.mp all_valid q h, correct q⟩
def table := scenarios.map fun rule =>
  [false,true].map fun input => stages.map fun stage => check (rule input stage)
example : table = [
  [[true,false,false],[true,true,true]],
  [[false,false,false],[false,true,true]],
  [[false,false,false],[false,true,true]],
  [[false,false,false],[false,true,false]],
  [[false,true,false],[false,false,false]]] := by decide

def main : IO Unit := do
  unless queries.all valid do throw (IO.userError "Invalid model")
  IO.println (reprStr table)
