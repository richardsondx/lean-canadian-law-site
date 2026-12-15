from pathlib import Path
import hashlib
root=Path('preview')
assert hashlib.sha256((root/'data/rules.js').read_bytes()).hexdigest()==Path('checks/validated.sha256').read_text()
s=(root/'index.html').read_text()
s=s.replace('<link rel=stylesheet href="style.css">','<style>'+(root/'style.css').read_text()+'</style>')
s=s.replace('<script src="reader.js"></script>','<script>'+(root/'reader.js').read_text()+'</script>')
s=s.replace('function load(key){return cache[key]??=new Promise((ok,bad)=>{pending[key]={ok,bad};const s=document.createElement(\'script\');s.onerror=bad;s.src=\'data/\'+key+\'.js\';document.head.append(s)})}',"""function load(key){return cache[key]??=new Promise((ok,bad)=>{pending[key]={ok,bad};receive(key,archive[key])})}""")
import json
data={f.stem:f.read_text().split('","')[1][:-2] for f in (root/'data').glob('*.js')}
import gzip,base64
assert len(data)==26
assert json.loads(gzip.decompress(base64.b64decode(data['scenarios'])))['digest']==Path('checks/validated.sha256').read_text()
s=s.replace('<script src="meaning.js"></script>','<script>'+(root/'meaning.js').read_text()+'</script>')
s=s.replace('<script src="meta.js"></script>','<script>'+(root/'meta.js').read_text()+';const archive='+json.dumps(data)+'</script>')
assert 'receive(key,archive[key])' in s
s=s.replace('</html>', '<!--\n'+Path("law-current/LICENSE").read_text()+'-->\n</html>')
Path('Federal-Library.html').write_text(s)
