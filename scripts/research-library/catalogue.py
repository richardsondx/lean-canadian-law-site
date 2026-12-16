import json,gzip,base64,csv,subprocess,xml.etree.ElementTree as ET
from pathlib import Path
law=Path('law-current')
out=Path('preview/data')
def put(key,x):
 raw=json.dumps(x,separators=(',',':'),ensure_ascii=False).encode()
 b=base64.b64encode(gzip.compress(raw,mtime=0)).decode()
 (out/(key+'.js')).write_text('receive("'+key+'","'+b+'")')
blocks={b['id']:b for b in json.load(open(law/'docs/rules-blocks.json'))['blocks']}
rules=[]
for f in sorted((law/'results').glob('*-rules.json')):
 key=f.name.removesuffix('-rules.json').replace('stage1-cwb','ita-cwb')
 rows=json.load(open(f))
 if type(rows)==dict:
  assert key=='f6'
  rows=[dict(x,pilot=k) for k,g in rows.items() for x in g]
 for row in rows:
  group={'C-46':'pilot-cc','I-3.3':'pilot-ita'}.get(row.get('pilot'),key)
  b=blocks.get(group,{})
  rules.append(dict(block=group,act=b.get('act',group),file=f.name,**row))
print(len(rules),len(blocks),set(x['block'] for x in rules)-blocks.keys())
put('rules',rules);put('blocks',blocks)
tables={}
for f in sorted((law/'results').glob('*.csv')):
 with f.open(newline='') as fp:
  rows=list(csv.reader(fp));cols=rows.pop(0)
 assert all(len(r)==len(cols) for r in rows),f
 if f.stem == 'divergences':
  # The frozen offline release predates the audit split. Reclassify its
  # own rows without replacing the rest of the archived release.
  historical = json.loads(Path('../../data/law-dates.json').read_text())['historical']
  archived = [row for row in rows if row in historical]
  rows = [row for row in rows if row not in historical]
  # This frozen release also split the two citations of the postal regulation.
  # Only remove the original missing-instrument rows, never section findings.
  postal = [
   ['regs', 'C.R.C. 1955, p. 2561', 'instrument only in English', '', ''],
   ['regs', 'C.R.C. 1955, p. 2802', 'instrument only in French', '', ''],
  ]
  assert all(row in rows for row in postal)
  rows = [row for row in rows if row not in postal]
  tables['historical-differences'] = len(archived)
  put('historical-differences', [cols, archived])
 tables[f.stem]=len(rows)
 put(f.stem,[cols,rows])
root=ET.parse('lookup.xml').getroot()
books=[]
for typ,field in [('Statutes','ChapterNumber'),('Regulations','AlphaNumber')]:
 entries={a.get('id'):a for a in root.find(typ)}
 for key,a in entries.items():
  if a.findtext('Language')!='en':continue
  other=entries[a.get('olid')] if typ=='Regulations' else next(e for e in entries.values() if e.findtext('Language')=='fr' and e.findtext(field)==a.findtext(field))
  title=lambda e:e.findtext('ShortTitle') or e.findtext('ReversedShortTitle')
  books.append([typ,a.findtext(field),title(a),other.findtext(field),title(other),a.findtext('LastConsolidationDate'),key,other.get('id')])
print(len(books),len(tables),sum(tables.values()))
put('books',books)
meta=dict(tables=tables,law=subprocess.check_output(['git','-C',str(law),'rev-parse','HEAD'],text=True).strip(),lookup='37bd482b1bbcff2da542853f6b14c7cf5b6f836f')
Path('preview/meta.js').write_text('const meta='+json.dumps(meta))
