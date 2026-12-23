from verify_library import root,out,excerpts,json
from collections import defaultdict,Counter
import gzip,base64
from pathlib import Path
def key(row):
 return json.dumps(row,sort_keys=True,ensure_ascii=False)
def project(r):
 return [r.get(k,[]) for k in 'id provision section kind actor statement conditions overrides quote amounts defLinks'.split()]
def build():
 matches=defaultdict(list)
 by_id=defaultdict(list)
 for f in sorted(root.glob('CaLaw/Rules/*.lean'))+sorted(root.glob('Rules/*.lean')):
  s=f.read_text()
  chunks=excerpts(s)
  if not chunks:continue
  p=out/('probe'+f.name)
  assert '\n'.join(chunks) in p.read_text()
  evaluated=[x for line in p.with_suffix('.log').read_text().splitlines() if line.startswith('[[') for x in json.loads(line)]
  assert len(chunks)==len(evaluated),f
  pos=0
  for c,row in zip(chunks,evaluated):
   pos=s.index(c,pos)
   by_id[row[0]].append(row)
   matches[key(row)].append([str(f.relative_to(root)),1+s.count('\n',0,pos),c])
 rules=json.loads(gzip.decompress(base64.b64decode(Path('preview/data/rules.js').read_text().split('","')[1][:-2])))
 # Some exports omit optional properties. Restore only absent values from a
 # unique Lean record, and require full equality before linking any source.
 for r in rules:
  if key(project(r)) in matches: continue
  candidates=by_id[r['id']]
  assert len(candidates)==1, (r['block'],r['id'])
  row=candidates[0]
  restored=[]
  if 'actor' not in r:
   r['actor']=row[4]
   restored.append('actor')
  for i,(edge,source) in enumerate(zip(r['overrides'],row[7],strict=True)):
   for field in ('note','targetEncoded'):
    if field not in edge:
     edge[field]=source[field]
     restored.append(f'overrides[{i}].{field}')
  assert restored and project(r)==row, (r['block'],r['id'])
  r['fromLean']=restored
 print('Records with Lean-sourced fields',sum('fromLean' in r for r in rules))
 modules=defaultdict(set)
 for r in rules:
  choices=matches[key(project(r))]
  if len(choices)==1: modules[r['block']].add(choices[0][0])
 seen=set()
 for r in rules:
  choices=[x for x in matches[key(project(r))] if x[0] in modules[r['block']]]
  assert len(choices)==1,(r['block'],r['id'])
  r['lean']=choices[0]
  loc=tuple(r['lean'][:2])
  assert loc not in seen
  seen.add(loc)
 assert len(seen)==sum(map(len,matches.values()))==10595
 print(len(seen),len(modules),len(set(x[0] for x in seen)))
 raw=json.dumps(rules,ensure_ascii=False,separators=(',',':')).encode()
 data=base64.b64encode(gzip.compress(raw,mtime=0)).decode()
 Path('preview/data/rules.js').write_text('receive("rules","'+data+'")')
if __name__=='__main__':build()
