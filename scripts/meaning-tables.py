"""Run from a built federal checkout. Emit finite evaluator outputs, never browser code."""
import json
import re
import subprocess
import sys
from pathlib import Path

revision = sys.argv[1]
assert re.fullmatch('[a-f0-9]{40}', revision)
report = json.loads(Path('semantic/coverage.json').read_text())
assert report['schema'] == 'calaw-semantic-coverage/2'
checks = {c['semantic_id']: c for c in report['checks'] if c['verdict'] == 'VERIFIED'}
bindings = json.loads(Path('semantic/bindings.json').read_text())
# Keep editorial wording keyed to the Lean field, never to its display order.
wording = {
    "CWB-D-ANI": {
        "hypotheticalYearIncome": ("The calculation starts with the individual’s hypothetical income for the year.", "individual's income for the year"),
        "listed56Inclusions": ("It includes an amount under paragraph 56(1)(q.1) or subsection 56(6).", "paragraph 56(1)(q.1) or subsection 56(6)"),
        "section79Gain": ("It includes a gain from disposing of property covered by section 79.", "gain from a disposition of property to which section 79 applies"),
        "gain40_3_21": ("It includes a gain described in subsection 40(3.21).", "gain described in subsection 40(3.21)"),
        "listed20Or60Deductions": ("An amount is deductible under paragraph 20(1)(ww), 60(y) or 60(z).", "paragraph 20(1)(ww) or 60(y) or (z)"),
    },
    "CC-214-AOE": {
        "hasLegalDuty": ("The person had a legal duty to take charge of the child.", "legal duty to do so"),
        "hasWilfulOmission": ("The person wilfully failed to take charge of the child.", "wilful omission to take charge of a child"),
        "hasLikelyUnprotectedExposure": ("The person dealt with the child in a way likely to leave the child exposed to risk without protection.", "likely to leave the child exposed to risk without protection"),
    },
}
tax_labels = {
    "section122_7Inquiry": "The question concerns section 122.7.",
    "spouseOrPartnerUnder122_6": "The person is a cohabiting spouse or common-law partner under section 122.6.",
    "designatedUnder118_6_1": "The institution is designated under subsection 118.6(1).",
    "under19YearEnd": "The child was under 19 at the end of the year.",
    "coresidentYearEnd": "The child lived with the individual at the end of the year.",
    "listed149Status": "Paragraph 149(1)(a) or (b) applied at some point in the year.",
    "fullTimeOver13Weeks": "The individual studied full time at a designated institution for more than 13 weeks in total during the year.",
    "confinedAtLeast90Days": "The individual was confined to a prison or similar institution for at least 90 days during the year.",
    "employmentWithoutSection8": "The calculation includes income from an office or employment without applying section 8.",
    "listed56Amount": "It includes an amount under paragraph 56(1)(n) or (o) or subparagraph 56(1)(r)(v).",
}

def readable(key):
    words = re.sub(r'(?<=[a-z])(?=[A-Z])|(?<=[A-Z])(?=[A-Z][a-z])|(?<=[a-zA-Z])(?=\d)|(?<=\d)(?=[a-zA-Z])', ' ', key.replace('_', ' ')).split()
    if words[0] == 'has' and len(words) > 1:
        words = words[1:]
    text = ' '.join(w if w.isupper() else w.lower() for w in words)
    return text[0].upper() + text[1:]

rules = []
groups = {}
program = [ '''
def emitRow (i n : Nat) (f : Nat → Bool) : IO Unit := do
  let bits := (List.range (2 ^ n)).map fun m => if f m then '1' else '0'
  IO.println s!"table {i} {String.mk bits}"
''']
for binding in bindings:
    sid = binding['semantic_id']
    check = checks.get(sid)
    ref = binding['reference_representation']
    if not check or not isinstance(ref, dict) or ref.get('relation') != 'iff':
        continue
    module = binding['lean_module']
    fn = binding['declaration']
    if not re.fullmatch(r'CaLaw\.Semantics\.\w+\.\w+\.evaluate', fn):
        continue
    ns = fn[:-len('.evaluate')]
    if (ns.rsplit('.', 1)[0] != module or ref.get('binder') != f'x : {ns}.Findings'
            or ref.get('target') != f'{fn} x = true'):
        continue
    path = module.replace('.', '/') + '.lean'
    name = ns.split('.')[-1]
    source = Path(path).read_text()
    match = re.search(rf'^namespace {name}\s+(.*?)^end {name}\b', source, re.M | re.S)
    if not match:
        continue
    body = match[1]
    record = re.search(r'structure Findings where\n((?:[ \t]+[^\n]+\n)+)', body)
    if not record:
        continue
    fields = []
    for line in record[1].splitlines():
        field = re.fullmatch(r'\s*(\w+)\s*:\s*Bool\s*(?:--\s*(.*))?', line)
        if not field:
            break
        key, label = field.groups()
        if check['block'] == 'ita-cwb':
            label = tax_labels.get(key, label)
        fields.append((key, label or readable(key)))
    else:
        if not 1 <= len(fields) <= 10:
            continue
        # Named fields keep labels and bit positions aligned regardless of record order.
        args = ', '.join(f'{key} := m.testBit {i}' for i, (key, _) in enumerate(fields))
        # The pilot imports Rules.CriminalCode, which collides with federal declarations.
        group = groups.setdefault(module == "CaLaw.Semantics.CriminalCodeGates", {})
        group.setdefault(module, []).append(f'#eval emitRow {len(rules)} {len(fields)} fun m => {fn} {{ {args} }}')
        statement = re.search(r'\.statement\s*=\s*("(?:[^"\\]|\\.)*")', body)
        title = json.loads(statement[1]) if statement else check['rule']
        edits = wording.get(check['rule'], {})
        labels = [edits.get(key, (label, ''))[0] for key, label in fields]
        phrases = [edits.get(key, ('', ''))[1] for key, _ in fields]
        rules.append(dict(id=sid, block=check['block'], rule=check['rule'],
                          scope=check['scope'], limits=check['unresolved'] + check.get('competing', []),
                          source=path+'#L'+str(source.count('\n', 0, match.start())+1),
                          title=title, labels=labels, phrases=phrases))

assert rules
for modules in groups.values():
    commands = [cmd for rows in modules.values() for cmd in rows]
    imports = ["import " + m for m in sorted(modules)]
    Path("InteractiveTables.lean").write_text("\n".join(imports + program + commands))
    result = subprocess.run(['lake', 'env', 'lean', 'InteractiveTables.lean'], stdout=subprocess.PIPE, text=True)
    if result.returncode:
        sys.exit("\n".join(line for line in result.stdout.splitlines() if not line.startswith("table "))[:3000])
    for i, bits in re.findall(r'^table (\d+) ([01]+)$', result.stdout, re.M):
        row = rules[int(i)]
        assert len(bits) == 2 ** len(row['labels'])
        row['bits'] = bits
assert all('bits' in row for row in rules)
verified = {b['block']: b['verified'] for b in report['blocks']}
registry = json.loads(Path('docs/rules-blocks.json').read_text())['blocks']
blocks = [{k: b[k] for k in ('id','act','title')} for b in registry]
assert set(verified) <= {b['id'] for b in blocks}
print(json.dumps(dict(revision=revision, blocks=blocks, verified=verified, rules=rules), separators=(',', ':')))
