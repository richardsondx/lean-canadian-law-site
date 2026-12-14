"""Precompute bounded, explicitly hypothetical edits with Semantica's public API."""
import base64, gzip, hashlib, json, operator
from pathlib import Path
from semantic_cases import check,inputs

src = Path("preview/data/rules.js").read_bytes()
digest = hashlib.sha256(src).hexdigest()
assert digest == Path("checks/validated.sha256").read_text()
rules = json.loads(gzip.decompress(base64.b64decode(src.split(b'","')[1][:-2])))

ops = {'<=':operator.le, '<':operator.lt, '>=':operator.ge, '>':operator.gt}
results = {}
def compare(key, differences):
    state,witness,count=check(key)
    assert state == ('REFUTED' if differences else 'VERIFIED')
    assert (witness in differences) if differences else witness is None
    assert count == inputs(key)[2].size()
    results[key] = [state, witness, count]

for size,edits in [(1,['same','negate']),(2,['same','either','first'])]:
    for edit in edits:
        key=f'logic:{size}:{edit}'
        diff=[]
        for world in inputs(key)[2].worlds():
            a,b=world['A'],world.get('B',True)
            changed={'same':a and b,'negate':not a,'either':a or b,'first':a}[edit]
            if (a and b)!=changed: diff.append(world)
        compare(key,diff)

# All values are integer counts of 1 / denominator units.
for n in sorted({n for r in rules for _,n,d in r.get('amounts', [])}):
    lo,hi = max(0,n-10), n+10
    for base in ('<=','>='):
        for edit in (base,base[0]):
            for m in range(lo,hi+1):
                differences = [{'x':x} for x in range(lo,hi+1) if ops[base](x,n) != ops[edit](x,m)]
                compare(f'{n}:{base}:{edit}:{m}',differences)
for flag in (False,True):
    for edit in (False,True):
        compare(f'{int(flag)}:flag:{int(edit)}',[{'index':0}] if flag!=edit else [])
payload = json.dumps(dict(digest=digest,results=results),separators=(',',':')).encode()
Path('preview/data/scenarios.js').write_text('receive("scenarios","'+base64.b64encode(gzip.compress(payload,mtime=0)).decode()+'")')
print(len(results),'bounded comparisons',sum(v[2] for v in results.values()),'worlds')
