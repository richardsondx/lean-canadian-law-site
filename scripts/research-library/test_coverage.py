from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as w:
 b=w.chromium.launch(channel='chrome')
 p=b.new_page(offline=True)
 p.goto(Path('Federal-Library.html').resolve().as_uri())
 p.wait_for_selector('.inspect')
 print(p.evaluate("""()=>{
 const stats={records:0,sourceFields:0,highlighted:0,playable:0,missing:0},examples=[]
 for(const r of rules){
  const fields=dimensions(r)
  stats.records++
  for(const item of fields){
   if(!r.lean[2].split('\\n').some(l=>l.trimStart().startsWith(item.key+' :='))){
    if(examples.length<5)examples.push([r.id,item.key])
    stats.missing++
   }
   stats.sourceFields++
  }
  const a=document.createElement('article')
  meaning(a,r)
  if(a.querySelector('p .phrase'))stats.highlighted++
  if(playable(r)){
   playground(a,r)
   if(!a.querySelector('.verdict'))throw Error(r.id)
   stats.playable++
  }
 }
 return [stats,examples]
}"""))
 b.close()
