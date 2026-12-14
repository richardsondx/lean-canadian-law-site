"""Run from semantica-gates using a Python environment with Semantica installed."""
import hashlib,subprocess,sys
from pathlib import Path
if not __debug__:raise RuntimeError('Do not disable validation assertions')
law=Path('law-current')
def git(*args):
 return subprocess.check_output(['git',*args],cwd=law,text=True).strip()
assert git('rev-parse','HEAD')=='96506d54a313eedbe2fa590ed806f6be47c9b4cf'
assert not git('status','--porcelain')
assert hashlib.sha256(Path('lookup.xml').read_bytes()).hexdigest()=='4b3236e4fc8349d264c9b3fce40f2520f29a58bde136f18a207285a99b894ed1'
Path('preview/data').mkdir(parents=True,exist_ok=True)
subprocess.run(['lake','build','CaLaw.Rules'],cwd=law,check=True)
for script in ['catalogue','verify_library','link_rules','corpus_check','playground','package_preview']:
 subprocess.run([sys.executable,script+'.py'],check=True)
