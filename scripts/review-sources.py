import subprocess
import csv,json,re,html,urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
def read(url):
    return urllib.request.urlopen(url,timeout=18).read().decode("utf-8-sig")
def clean(s):
    return " ".join(html.unescape(re.sub('<[^>]+>','',s)).split())
regions=json.load(open("data/previews.json"))["regions"]
def external(slug):
    try:
        url='https://raw.githubusercontent.com/richardsondx/lean-'+slug+'-law/main/results/faults-external.csv'
        rows=list(csv.reader(read(url).splitlines()))
        if rows[0]==['group','chapter','site','target']:
            taken={}
            for r in rows[1:]:
                if len(r)==4 and r[3] and not r[3].lower().startswith(('this ','that ','the former ')):taken.setdefault(r[1],r)
            if taken:regions[slug]['faults-external']=[rows[0]]+list(taken.values())[:12]
    except Exception as e:print(slug,e)
def inspect(item):
    file,r=item
    code=r[1].split('/')[-1]
    url='https://www.ontario.ca/laws/statute/'+code
    try:
        body=subprocess.check_output(["curl","-fsSL","--max-time","25",url]).decode()
        title=clean(re.search('<title>(.*?)</title>',body,re.S).group(1)).strip('"').split(', S.O.')[0]
        result={'name':title,'url':url,'quotes':[]}
        if file=='divergences':return (file+code,result)
        chunks=re.split(r'<p class="section">',body)[1:]
        for chunk in chunks:
            num=r[2].split(':')[-1]
            if not re.match(re.escape(num)+r'(?![\d.])',clean(chunk)):continue
            anchor=re.search(r'name="(BK\d+)"',chunk)
            text=clean(chunk)
            if not anchor:continue
            target=re.search(r'(?<![\d.])'+re.escape(r[-1])+r'(?!\d)',text,re.I)
            start=max(0,target.start()-105) if target else 0
            result['quotes'].append([anchor[1],('…' if start else '')+text[start:start+250]+'…',bool(target)])
            if len(result['quotes'])>=2 or file!='duplicates':break
        return (file+code,result)
    except Exception as e:print(code,e)
with ThreadPoolExecutor(5) as pool:
    list(pool.map(external,regions))
    items=[(f,row) for f,rs in regions['ontario'].items() for row in rs[1:]]
    details=dict(filter(None,pool.map(inspect,items)))
Path('data/review.json').write_text(json.dumps({'regions':regions,'details':details},ensure_ascii=False,indent=1))
