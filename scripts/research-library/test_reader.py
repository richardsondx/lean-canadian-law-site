from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as w:
 b=w.chromium.launch(channel='chrome')
 p=b.new_page(viewport=dict(width=1400,height=950),device_scale_factor=.65,offline=True)
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.goto(Path('Federal-Library.html').resolve().as_uri())
 p.wait_for_selector('article h2',timeout=9000)
 p.screenshot(path='checks/home.png')
 assert '102(1)' in p.inner_text('article h2')
 for i in [1,2,3,0]:
  p.locator('article .actions button').nth(i).click()
  if i==1:
   p.screenshot(path='checks/code.png')
   assert p.inner_text('code')==p.evaluate('view[0].lean[2]')
  if i==2:assert 'targetEncoded' in p.inner_text('code')
  if i==3:assert '11 fields' in p.inner_text('article')
 p.get_by_text('See related rules',exact=False).first.click()
 assert '102(1.1)' in p.inner_text('article h2')
 p.locator('#lang').click()
 p.wait_for_selector('html[lang=fr] article h2')
 assert '102(1.1)' in p.inner_text('article h2')
 p.locator('#lang').click()
 p.wait_for_selector('html[lang=en] article h2')
 p.get_by_text('Find Act',exact=False).first.click()
 assert 'Bankruptcy and Insolvency Act' in p.inner_text('article h2')
 p.get_by_text('Related groups').click()
 assert 'Bankruptcy and Insolvency Act' in p.inner_text('article')
 print(errors)
 assert not errors
