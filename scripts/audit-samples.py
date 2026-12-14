import csv,json,urllib.request,xml.etree.ElementTree as ET
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
def get(url):
    with urllib.request.urlopen(url,timeout=25) as f:return f.read().decode('utf-8-sig')
def clean(x):return ' '.join(''.join(x.itertext()).split())
audit=json.load(open('data/audit.json'))
def extract(code):
    out=[]
    for lang,folder in [('en','eng/acts'),('fr','fra/lois')]:
        if lang=='fr' and not any(r[1]==code and r[0].startswith('fr') for rows in audit for r in rows):continue
        try:root=ET.fromstring(get('https://raw.githubusercontent.com/justicecanada/laws-lois-xml/main/'+folder+'/'+code+'.xml'))
        except Exception as e: print(code,e);continue
        for s in root.findall('.//Section'):
            n=s.findtext('Label')
            if not n:continue
            if code in ('A-1','C-3','I-9','B-8.05') and lang=='en':
                for d in s.findall('.//Definition')[:10]:
                    term=d.findtext('.//DefinedTermEn')
                    if term:out.append(['def',code,n,term,clean(d)[:220]])
            for i,rows in enumerate(audit):
                for r in rows:
                    if r[1]!=code or 'body:'+n not in r or not (r[0].startswith(lang) or r[0]=='acts'):continue
                    x=next((t for t in s.iter('Text') if i==0 and any(clean(z)==r[3] for z in t.iter('XRefInternal'))),s)
                    text=clean(x)
                    pos=max(0,text.find(r[3])-80) if i==0 else 0
                    v=[str(i),code,lang+' § '+n,r[3] if i==0 else '',text[pos:pos+240]]
                    if v not in out:out.append(v)
        if code=='A-1':
            for row in root.iter():
                if row.tag.lower()=='row' and len(list(row))>1:
                    out.append(['table',code,'Schedule II',row[0].findtext('.//BilingualItemEn') or clean(row[0]),clean(row[1])])
    return out
def province(j):
    out={}
    for file in ['faults-internal','duplicates','divergences','faults-defRefs']:
        try:
            rows=list(csv.reader(get(j['repoUrl'].replace('github.com','raw.githubusercontent.com')+'/main/results/'+file+'.csv').splitlines()))
            if len(rows)>1:out[file]=[rows[0]]+list({r[1]:r for r in rows[1:] if len(r)>1}.values())[:12]
        except Exception:pass
    return j['slug'],out
with ThreadPoolExecutor(8) as pool:
    codes=sorted({'A-1'}|{r[1] for rows in audit for r in rows if 'acts' in r[0]})
    samples=sum(pool.map(extract,codes),[])
    regions=dict(pool.map(province,[j for j in json.load(open('data/progress.json'))['jurisdictions'] if j['slug']!='federal' and j['status']=='Done']))
    print(len(samples),len([r for r in samples if r[0]=='table']))
    Path('data/previews.json').write_text(json.dumps(dict(samples=samples,regions=regions),ensure_ascii=False,indent=1))
