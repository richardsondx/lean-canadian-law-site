"""Refresh the static Justice Canada catalogue and project audit samples."""
import csv, io, json, urllib.request, xml.etree.ElementTree as ET

def read(url):
    return urllib.request.urlopen(url, timeout=60).read().decode('utf-8-sig')

def save(file, data):
    with open('data/'+file+'.json','w') as out:
        json.dump(data,out,ensure_ascii=False,indent=1)

acts={}
for law in ET.fromstring(read('https://raw.githubusercontent.com/justicecanada/laws-lois-xml/main/lookup/lookup.xml')).findall('Statutes/Statute'):
    chapter=law.findtext('ChapterNumber')
    title=law.findtext('ShortTitle') or law.findtext('ReversedShortTitle')
    if chapter and title and law.findtext('ConsolidateFlag')=='True':
        acts.setdefault(chapter,{})[law.findtext('Language')]=title
save('acts',[dict(code=k,en=v.get('en') or v['fr'],fr=v.get('fr') or v['en']) for k,v in acts.items()])
save('audit',[[row for row in csv.reader(io.StringIO(read('https://raw.githubusercontent.com/richardsondx/lean-canadian-law/main/results/'+name+'.csv')))][1:] for name in ['faults-internal','divergences','duplicates']])

from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

folder=Path("public/rules")
folder.mkdir(exist_ok=True)
def extract(name):
    source=json.loads(read("https://raw.githubusercontent.com/richardsondx/lean-canadian-law/main/results/"+name))
    if name=="f6-rules.json":
        for code,key in [("C-46","pilot-cc"),("I-3.3","pilot-ita")]:
            (folder/(key+".json")).write_text(json.dumps(source[code],ensure_ascii=False))
        return
    if isinstance(source,dict):
        source=source.get("rules",[])
    rows=[{k:r.get(k) for k in ("id","provision","statement","quote","conditions","overrides")} for r in source if isinstance(r,dict) and r.get("statement")]
    key=name.removesuffix("-rules.json").replace("stage1-cwb","ita-cwb")
    if rows:
        (folder/(key+".json")).write_text(json.dumps(rows,ensure_ascii=False))
        return key
    print("No rows",name)

files=json.loads(read("https://api.github.com/repos/richardsondx/lean-canadian-law/contents/results"))
with ThreadPoolExecutor(6) as pool:
    save("rule-files",["pilot-cc","pilot-ita"]+list(filter(None,pool.map(extract,[f["name"] for f in files if f["name"].endswith("-rules.json")]))))

# Bundle a compact first render while keeping retired block URLs accessible.
registry=json.loads(Path('data/rules-blocks.json').read_text())
known={b['id'] for b in registry['blocks']}
root='https://raw.githubusercontent.com/richardsondx/lean-canadian-law/'
latest=json.loads(read(root+'main/docs/rules-blocks.json'))
save('additional-blocks',[b for b in latest['blocks'] if b['id'] not in known])
live=json.loads(read(root+'site-data/site-data.json'))
for b in live['blocks']:
    b.pop('verifications',None)
save('progress',{k:live[k] for k in ('generatedAt','counts','blocks','blocksSummary','federalPicture','jurisdictions','activity','submissions','claimHistory','judgingHistory')})
