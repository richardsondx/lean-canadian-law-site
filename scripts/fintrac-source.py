"""Export complete operative paragraphs of sections 156 and 157 from the pinned XML. Usage: python3 scripts/fintrac-source.py /path/to/laws-lois-xml data/fintrac-source.json."""
from pathlib import Path
from subprocess import check_output
import xml.etree.ElementTree as ET,json,sys
root=sys.argv[1]
pin='855cdfc65207a6906c414e09a77d7f93267c5356'
out={'commit':pin,'sections':{}}
for lang,path in [('en','eng/regulations/SOR-2002-184.xml'),('fr','fra/reglements/DORS-2002-184.xml')]:
 tree=ET.fromstring(check_output(['git','-C',root,'show',pin+':'+path]))
 for s in tree.iter('Section'):
  section=s.findtext('Label')
  if section not in ('156','157'):continue
  lines=[]
  for n in s.iter():
   if n.find('Text') is None:continue
   lines.append([{'Section':0,'Subsection':0,'Paragraph':1,'Subparagraph':2}[n.tag],n.findtext('Label'),''.join(n.find('Text').itertext())])
  assert len(lines)=={'156':15,'157':5}[section]
  out['sections'].setdefault(section,{})[lang]=lines
assert all(set(out['sections'][k])=={'en','fr'} for k in ['156','157'])
Path(sys.argv[2]).write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n')
