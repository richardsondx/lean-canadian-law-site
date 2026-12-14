"""Compare indexed override flags and amount values, not statutory outcomes."""
import base64,gzip,json,time,hashlib
from pathlib import Path
from collections import Counter
from functools import lru_cache
from fractions import Fraction
from semantica.api import SemanticProject
from semantica.sir import Expr,int_domain
from verify_library import excerpts
project=SemanticProject.open('C')
rules=json.loads(gzip.decompress(base64.b64decode(Path('preview/data/rules.js').read_text().split('","')[1][:-2])))
lean={}
for original in [*Path('law-current/CaLaw/Rules').glob('*.lean'),*Path('law-current/Rules').glob('*.lean')]:
 f=Path('checks')/('probe'+original.stem+'.log')
 if not excerpts(original.read_text()): continue
 rows=[row for line in f.read_text().splitlines() if line.startswith('[[') for row in json.loads(line)]
 for src,row in zip(excerpts(original.read_text()),rows,strict=True):
  lean[(f.stem,src)]=row
def data(edges,amounts):
 return tuple(x['targetEncoded'] for x in edges),tuple(Fraction(n,d) for _,n,d in amounts)
pairs=[]
for r in rules:
 path,line,src=r['lean']
 row=lean['probe'+Path(path).stem,src]
 assert row[0]==r['id']
 ref=data(row[7],row[9])
 candidate=data(r['overrides'],r.get('amounts',[]))
 if any(ref) or any(candidate):pairs.append(((path,line),ref,candidate))
def predicate(data):
 flags,amounts=data
 terms=[Expr.and_(Expr.compare('index','==',i),Expr.const(v)) for i,v in enumerate(flags)]
 # Compare amounts with exact rational equality.
 return terms
@lru_cache(maxsize=None)
def check(identity,left,right):
 assert tuple(map(len,left))==tuple(map(len,right))
 start=len(left[0])
 def model(data):
  parts=predicate(data)
  for i,(v,w) in enumerate(zip(data[1],left[1])):
   eq=Expr.compare_terms(Expr.num(v),'==',Expr.num(w))
   parts.append(Expr.and_(Expr.compare('index','==',start+i),eq))
  return Expr.or_(*parts)
 result=project.verify_expressions(model(left),model(right),int_domain('index',0,start+len(left[1])-1))
 return result.state,result.worlds_checked
def sweep(name,items):
 old=check.cache_info().hits
 t=time.perf_counter()
 results=[check(*p) for p in items]
 print(name,len(results),Counter(s for s,n in results),sum(n for s,n in results),'worlds in result set',check.cache_info().hits-old,'cache hits',round(time.perf_counter()-t,4),'seconds')
 return [s for s,n in results]
assert set(sweep('cold',pairs))=={'VERIFIED'}
assert set(sweep('warm',pairs))=={'VERIFIED'}
def change(p):
 key,left,(flags,amounts)=p
 if flags:flags=(not flags[0],)+flags[1:]
 else:amounts=(amounts[0]+1,)+amounts[1:]
 return key,left,(flags,amounts)
assert sweep('changed',[change(pairs[0])]+pairs[1:])==['REFUTED']+['VERIFIED']*(len(pairs)-1)
assert set(sweep('mutations',list(map(change,pairs))))=={'REFUTED'}

Path("checks/validated.sha256").write_text(hashlib.sha256(Path("preview/data/rules.js").read_bytes()).hexdigest())
