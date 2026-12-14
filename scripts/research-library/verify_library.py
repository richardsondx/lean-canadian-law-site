from pathlib import Path
import subprocess,re,json,concurrent.futures,os,time
root=Path('law-current').resolve()
out=Path('checks').resolve()
out.mkdir(exist_ok=True)
probe='''
open CaLaw.Rules
def projectRow (r : Rule) : Lean.Json :=
  Lean.Json.arr #[
    Lean.toJson r.id, Lean.toJson r.provision, Lean.toJson r.sectionLabel,
    Lean.toJson ((reprStr r.kind).splitOn ".").getLast!,
    Lean.toJson r.actor, Lean.toJson r.statement, Lean.toJson r.conditions,
    Lean.toJson (r.overrides.map fun o => Lean.Json.mkObj [
      ("kind", Lean.toJson ((reprStr o.kind).splitOn ".").getLast!),
      ("target", Lean.toJson o.target), ("targetEncoded", Lean.toJson o.targetEncoded),
      ("words", Lean.toJson o.words), ("note", Lean.toJson o.note)]),
    Lean.toJson r.quote, Lean.toJson (r.amounts.map fun (s,a) => #[Lean.toJson s, Lean.toJson a.num, Lean.toJson a.den]),
    Lean.toJson r.defLinks]
'''
def excerpts(s):
 return re.findall(r'^def \S+ : Rule :=.*?}(?=\n(?:\n|$))',s,re.M|re.S)
def run(f):
 s=f.read_text()
 names=re.findall(r'^def (\S+) : Rule :=',s,re.M)
 if not names:return
 s='import CaLaw.Rules\nopen CaLaw.Rules\nset_option maxRecDepth 8192\nset_option maxHeartbeats 0\n'+'\n'.join(excerpts(s))
 p=out/('probe'+f.name)
 code='import Lean.Data.Json\n'+s+'\n'+'\n'+probe
 for i in range(0,len(names),25):
  code+='\n#eval IO.println (Lean.Json.compress (Lean.toJson (['+', '.join(names[i:i+25])+'].map projectRow)))\n'
 p.write_text(code)
 start=time.monotonic()
 with p.with_suffix('.log').open('w') as log:
  res=subprocess.run(['lean',p],cwd=root,env=dict(os.environ,LEAN_PATH=str(root/'.lake/build/lib/lean'),LEAN_NUM_THREADS='2'),stdout=log,stderr=subprocess.STDOUT)
 print(f.name,len(names),res.returncode,round(time.monotonic()-start,2),flush=True)
 return res.returncode
if __name__=='__main__':
 files=sorted(root.glob('CaLaw/Rules/*.lean'))+sorted(root.glob('Rules/*.lean'))
 with concurrent.futures.ThreadPoolExecutor(4) as pool: assert not any(list(pool.map(run,files)))
