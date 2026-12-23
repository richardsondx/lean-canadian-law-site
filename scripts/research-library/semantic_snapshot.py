"""Match scoped Meaning checks by block and rule, preserving multiple bindings."""
from pathlib import Path
import base64, gzip, json

folder = Path('preview/data')
coverage = json.loads(Path('law-current/semantic/coverage.json').read_text())
rules = json.loads(gzip.decompress(base64.b64decode((folder/'rules.js').read_text().split('","')[1][:-2])))
ids = {(r['block'], r['id']) for r in rules}
assert len(ids) == len(rules) == coverage['totals']['encoded']
checks = {}
for check in coverage['checks']:
    if check['verdict'] != 'VERIFIED' or not check.get('rule'):
        continue
    block, rule = check['block'], check['rule']
    assert (block, rule) in ids
    checks.setdefault(block, {}).setdefault(rule, []).append(check)
assert sum(map(len, checks.values())) == coverage['totals']['verified'] == 10518
raw = json.dumps(checks, ensure_ascii=False, separators=(',', ':')).encode()
(folder/'semantic.js').write_text('receive("semantic","' + base64.b64encode(gzip.compress(raw, mtime=0)).decode() + '")')
