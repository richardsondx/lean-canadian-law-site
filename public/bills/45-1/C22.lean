import LawLib.Bilingual

/- C-22, 45-1, Commons third reading, cl 41, proposed s 5(2)(d), (4).
   Semantica d482057b42dbb55d7c6c1f10c49bc85058613181, lean/LawLib.
   Only whole months 1..7. Input describes what retention would reveal.
   'other' assumes metadata revealing none of the three excluded matters.
   A positive answer leaves reasonableness and all other conditions open. -/
namespace Retention
inductive Reveals where
  | other | content | history | social
  deriving DecidableEq

-- EN: not exceeding six months. Exclude each listed revelation.
def english (r : Reveals) (m : Nat) : Bool :=
  decide (m ≤ 6) && r != .content && r != .history && r != .social

-- FR: au plus six mois. Translate the list by cases.
def french (r : Reveals) (m : Nat) : Bool :=
  match r with
  | .other => decide (m < 7)
  | .content | .history | .social => false

def casesList := [Reveals.other, .content, .history, .social]
def months := List.range' 1 7
open LawLib.Bilingual

theorem agreement : casesList.all (fun r =>
    !(divergent (english r) (french r) months)) = true := by decide

-- Negative control. Reading the ceiling as exclusive would change month six.
example : divergent (english .other) (fun m => decide (m < 6)) [6] = true := by decide
example : shared (english .other) (french .other) 6 = true := by decide
example : shared (english .other) (french .other) 7 = false := by decide
example : shared (english .history) (french .history) 1 = false := by decide

def row (r : Reveals) := months.map (shared (english r) (french r))
end Retention

def main : IO Unit := IO.println (reprStr (Retention.casesList.map Retention.row))
