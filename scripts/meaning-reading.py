"""Add reading guides for verified bindings without an executable browser table."""
from collections import defaultdict
import json
import re
import sys
from pathlib import Path

path = Path(sys.argv[1])
data = json.loads(path.read_text())
checks = json.loads(Path('semantic/coverage.json').read_text())['checks']
done = {(row['block'], row['rule']) for row in data['rules']}
records = {}
metadata = {}
links = {}
quotes = {}
conditions = {}
quoted = r'"(?:[^"\\]|\\.)*"'
for source in [*sorted(Path('CaLaw/Rules').glob('*.lean')), Path('Rules/CriminalCode.lean')]:
    text = source.read_text()
    for match in re.finditer(r'\bid\s*:=\s*"([^"]+)"(.*?)(?=\n(?:def |end |private def )|\Z)', text, re.S):
        body = match[2]
        statement = re.search(r'statement\s*:=\s*(' + quoted + ')', body)
        if statement:
            kind = re.search(r'kind\s*:=\s*\.(\w+)', body)
            def field(name):
                found = re.search(r'\b' + name + r'\s*:=\s*(' + quoted + ')', body)
                return json.loads(found[1]) if found else ''
            metadata[(source,match[1])] = dict(kind=kind[1] if kind else 'unknown',
                                                actor=field('actor'), provision=field('provision'))
            records.setdefault(match[1], []).append((source, text.count('\n', 0, match.start())+1, json.loads(statement[1])))
            facts = re.search(r'conditions\s*:=\s*\[((?:'+quoted+r'|[\s,])*)\]',body)
            conditions[source,match[1]] = [json.loads(v) for v in re.findall(quoted,facts[1])] if facts else []
            quotes[source,match[1]] = field('quote')
            definitions = re.search(r'defLinks\s*:=\s*\[([^\]]*)\]',body)
            overrides = re.findall(r'kind\s*:=\s*\.(\w+),\s*target\s*:=\s*"([^"]+)",\s*targetEncoded\s*:=\s*(true|false)', body)
            links[source,match[1]] = (re.findall(r'"([^"]+)"', definitions[1]) if definitions else [],
                overrides, json.loads(statement[1]), str(source)+'#L'+str(records[match[1]][-1][1]))
# Keep references local to the instrument. Identical provision numbers are
# common across Acts. A definition link must name an actual record.
by_number = defaultdict(list)
children = defaultdict(list)
exceptions = defaultdict(list)
number = r'\d+(?:\.\d+)*(?:\([\w.]+\))*'
reference = re.compile(r'\b(subsection|section|paragraph|subparagraph|s\.)s?\s+('+number+r'|(?:\([\w.]+\))+)', re.I)

def parent(p):
    return re.sub(r'\([\w.]+\)$', '', p)

def instrument(k):
    return k[1].split('-')[0]

for key, info in metadata.items():
    act, p = instrument(key), info['provision']
    by_number[act,p].append(key)
    if parent(p) != p:
        children[act,parent(p)].append(key)
    for kind, target, encoded in links[key][1]:
        if kind == 'exception' and encoded == 'true' and re.fullmatch(number,target):
            exceptions[act,target].append(key)

def continued(rest, previous):
    while True:
        match=re.match(r'(?:,\s*(?:(?:or|and)\s+)?|\s+(?:or|and)\s+)(\([\w.]+\)|'+number+r')(?=$|[\s,;.]|\))',rest)
        if not match:
            return
        item=match[1]
        if item.startswith('('):
            if parent(previous)==previous or previous.rsplit('(',1)[1][0].isdigit()!=item[1].isdigit():
                return
            item=parent(previous)+item
        elif '(' not in item:
            # A bare quantity or year could be unrelated.
            return
        yield item
        previous=item
        rest=rest[match.end():]

def dependencies(root, labels):
    seen = {root[1]}
    context, gaps = [], []
    act = instrument(root)

    def visit(key, depth):
        p = metadata[key]['provision']
        defs, overrides, text, source = links[key]
        def add(candidate, relation, excerpt=None):
            if candidate[1] in seen or instrument(candidate) != act:
                return
            seen.add(candidate[1])
            item = metadata[candidate]
            context.append(dict(rule=candidate[1], provision=item['provision'], relation=relation,
                                text=excerpt or links[candidate][2], source=links[candidate][3],
                                via=p if depth else '',
                                criteria=conditions[candidate] if not depth and relation in
                                ('When this exception applies','Referenced rule','How this fits into the wider rule') else []))

        def resolve(target, relation):
            matches = [k for k in by_number[act,target] if k != key]
            if len(matches)==1:
                add(matches[0], relation)
            elif not matches and target != p:
                parts = children[act,target]
                if parts and len(parts)<=6 and len({metadata[k]['provision'] for k in parts})==len(parts):
                    for k in parts:
                        add(k, 'Parts of section '+target)
                elif parent(target)!=target and len(by_number[act,parent(target)])==1:
                    k=by_number[act,parent(target)][0]
                    marker=target[len(parent(target)):]
                    quote=quotes[k]
                    if marker in quote:
                        add(k, 'Wording for '+target, quote)
                    else:
                        add(k, 'Context for '+target)
                        gaps.append(target)
                else:
                    gaps.append(target)
            elif len(matches)>1 and target != p:
                gaps.append(target)

        # A shared section number alone cannot identify which definition
        # or alternative reading an exception modifies.
        if len(by_number[act,p])==1:
            for k in exceptions[act,p]:
                add(k, 'Possible exception')
        for kind,target,encoded in overrides:
            if not re.fullmatch(number,target):
                continue
            if encoded=='true':
                resolve(target, {'exception':'Rule affected by this exception','subjectTo':'What may limit this rule',
                                  'notwithstanding':'Rule this can override'}.get(kind,'Related provision'))
            else:
                gaps.append(target)
        if parent(p)!=p and len(by_number[act,parent(p)])==1:
            add(by_number[act,parent(p)][0], 'How this fits into the wider rule')
        if (not depth or any(o[0]=="exception" for o in overrides)) and (metadata[key]['kind']=='applicationGate' or re.search(r'\b(?:paragraphs|subparagraphs|any of the following)\b',text,re.I)):
            for k in children[act,p]:
                add(k,'When this exception applies' if any(o[0]=='exception' for o in overrides) else 'Details of this rule')
        if not depth:
            if re.search(r'^In any other case',text):
                for k in children[act,parent(p)]:
                    add(k,'Other case in the same section')
            if 'prescribed exception' in text and 'regulation' in quotes[key]:
                gaps.append('the exception in the regulations')
            prose=re.split(r' External gaps?:| Prose conditions| Case-law gap:| Bilingual | French version:| The French text| Part [IVX]+ itself',text)[0]
            prose=re.sub(r'\(\d{4}, c\. [^)]+\)', '', prose)
            prose += ' ' + ' '.join(labels)
            for m in reference.finditer(prose):
                if prose[m.end():].startswith(' is repealed'):
                    continue
                target=m[2]
                if re.match(r' of (?:the |an? )?[\w -]+(?:Act|Regulations|Code)\b',prose[m.end():]):
                    continue
                if target.startswith('('):
                    base = p.split('(')[0]
                    if m[1].lower()=='paragraph' and re.match(r'\([a-z]',target):
                        base = p.split(')')[0]+')' if re.match(r'^\d[\d.]*\(\d',p) else base
                    elif m[1].lower()!='subsection' and not re.match(r'\(\d',target):
                        continue
                    target=base+target
                resolve(target,'Referenced rule')
                # A continued citation inherits only the omitted level. Never
                # treat an unrelated parenthesized aside as another paragraph.
                for other in continued(prose[m.end():],target):
                    resolve(other,'Referenced rule')
            for m in re.finditer(r'\b(?:one of|under|in) ('+number+r'\([a-z]\))(?=,? (?:or |and )?\([a-z]\))',prose,re.I):
                if m[1].split('(')[0]==p.split('(')[0]:
                    for other in [m[1],*continued(prose[m.end():],m[1])]:
                        resolve(other,'Referenced rule')
        if depth and 'meaning assigned by section' in text:
            for m in reference.finditer(text):
                resolve(m[2],'Definition')
        for rule in defs:
            if rule=='CC-2-PERSON' and not re.search(r'\bperson\b',text,re.I):
                continue
            candidates=[(s,rule) for s,_,_ in records.get(rule,[]) if (s.parent==Path('Rules'))==(key[0].parent==Path('Rules'))]
            if len(candidates)==1 and instrument(candidates[0])==act:
                k=candidates[0]
                add(k,'Definition' if metadata[k]['kind']=='definition' else 'Related rule')
            elif not depth:
                gaps.append('a linked definition')
    visit(root,0)
    # Follow dependencies of the linked rules once, without looping or
    # letting secondary references crowd out the direct ones.
    for item in list(context):
        if len(context)>=10:
            gaps.append('further references')
            break
        visit((Path(item['source'].split('#')[0]),item['rule']),1)
    return dict(context=context[:12], missing=list(dict.fromkeys(gaps + (['other linked rules'] if len(context)>12 else []))))

data['readings'] = []
for check in checks:
    key = (check['block'], check['rule'])
    if check['verdict'] != 'VERIFIED' or not key[1] or key in done:
        continue
    candidates = records.get(key[1], [])
    if len(candidates) > 1:
        candidates = [c for c in candidates if (c[0].parent == Path('Rules')) == (key[0] == 'pilot-cc')]
    if len(candidates) != 1:
        print('Unresolved source', key, file=sys.stderr)
        continue
    source, line, title = candidates[0]
    data['readings'].append(dict(id=check['semantic_id'], block=key[0], rule=key[1], title=title,
        labels=[], phrases=[], bits='', scope=check['scope'], limits=check['unresolved'] + check.get('competing', []),
        source=str(source)+'#L'+str(line)))
    done.add(key)
print(len(data['readings']), 'reading guides')
for row in data['rules'] + data['readings']:
    candidates = records.get(row['rule'], [])
    if len(candidates) > 1:
        candidates = [c for c in candidates if (c[0].parent == Path('Rules')) == (row['block'] == 'pilot-cc')]
    if len(candidates) > 1:
        stem = row['block'].removeprefix('cc-').replace('-', '')
        candidates = [c for c in candidates if c[0].stem.lower() == stem]
    if len(candidates) == 1:
        row.update(dependencies((candidates[0][0],row["rule"]),row["labels"]))
        row.update(metadata[candidates[0][0],row['rule']])
path.write_text(json.dumps(data, separators=(',', ':')))
