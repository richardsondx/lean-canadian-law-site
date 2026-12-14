"""Build distinct English Act-to-Act links from the project's resolved named citations."""
import csv,io,json,urllib.request,collections
from pathlib import Path
source="https://raw.githubusercontent.com/richardsondx/lean-canadian-law/main/results/f1-plaintext-refs.csv"
codes={a['code'] for a in json.load(open('data/acts.json'))}
pairs=collections.defaultdict(collections.Counter)
with urllib.request.urlopen(source) as raw:
 for r in csv.DictReader(io.TextIOWrapper(raw,encoding='utf-8-sig')):
    a,b=r['source_chapter'],r['target_chapter']
    if r['group']=='en-acts' and r['status']=='ok' and r['kind']=='named' and a!=b and a in codes and b in codes:
        pairs[a][b]+=1
print(len(pairs),sum(map(len,pairs.values())),collections.Counter(b for v in pairs.values() for b in v).most_common(6))
Path('data/connections.json').write_text(json.dumps(pairs,sort_keys=True,indent=1))
