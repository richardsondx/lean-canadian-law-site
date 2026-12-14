"""Refresh Act-level source dates from Justice Canada's English consolidations."""
import json
import urllib.request
import xml.etree.ElementTree as ET
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor

def dates(code):
    url = f'https://raw.githubusercontent.com/justicecanada/laws-lois-xml/main/eng/acts/{code}.xml'
    with urllib.request.urlopen(url,timeout=40) as source:
        _, root = next(ET.iterparse(source, events=['start']))
    ns = '{http://justice.gc.ca/lims}'
    return code, {'amended': root.attrib[ns+'lastAmendedDate'], 'current': root.attrib[ns+'current-date']}

blocks=json.loads(Path('data/progress.json').read_text())['blocks']
codes=sorted({b['act'].rsplit('(',1)[1].rstrip(')') for b in blocks if b['status']=='done'})
with ThreadPoolExecutor(4) as pool:
    result=dict(pool.map(dates,codes))
Path('data/law-dates.json').write_text(json.dumps(result,indent=2)+'\n')
