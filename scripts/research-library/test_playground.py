from playwright.sync_api import sync_playwright
from pathlib import Path
import sys
with sync_playwright() as w:
 b=w.chromium.launch(channel='chrome',headless=True)
 live=len(sys.argv)>1
 p=b.new_page(viewport={'width':1440,'height':1210},device_scale_factor=.65,offline=not live)
 p.set_default_timeout(5500)
 errors=[]
 p.on("pageerror",lambda e:errors.append(str(e)))
 p.goto(sys.argv[1] if live else Path("Federal-Library.html").resolve().as_uri())
 p.wait_for_selector('.phrase')
 assert p.locator('.phrase').count()>=5
 for k in ['actor','kind','override','amount']:
  p.locator('p .phrase.'+k).first.click()
  assert k in p.inner_text('.inspect pre')
 p.click('.inspect .primary')
 def verdict(state):
  assert p.inner_text('.verdict b')==state
  if live:p.wait_for_selector('.live:has-text("matched")')
 verdict('REFUTED')
 assert 'Day 6' in p.inner_text('.outcome h3')
 assert p.locator('.different').count()==2
 if not live:p.screenshot(path='checks/playground.png')
 p.click('.controls .quiet');verdict('VERIFIED')
 p.locator('.controls select').nth(1).select_option('strict');verdict('REFUTED')
 p.locator('.labhead select').select_option('2');verdict('REFUTED')
 p.click('.controls .quiet');verdict('VERIFIED')
 p.locator('.labhead select').select_option('3');verdict('REFUTED')
 assert p.locator('tr.different').count()==2
 p.locator('.logicFields select').last.select_option('same');verdict('VERIFIED')
 p.locator('nav button').nth(4).click()
 print('playable',p.inner_text('#msg'))
 assert p.evaluate('view.length')==8541
 for k,n in [('conditions',7792),('amounts',1548),('overrides',None)]:
  p.select_option('#filter',k)
  if n:assert p.evaluate('view.length')==n
  verdict('REFUTED')
 p.locator('nav button').nth(5).click()
 for k,n in [('verified',10518),('pending',77),('projection',6379),('tested',4216)]:
  p.select_option('#filter',k);assert p.evaluate('view.length')==n
 p.locator('.primary').first.click();verdict('REFUTED')
 p.locator('nav button').nth(1).click()
 p.wait_for_selector('.graph')
 p.evaluate('openGroup(Object.values(blocks).find(x=>x.dependsOn.length).id)')
 p.locator('.nodes button').first.click()
 p.wait_for_selector('.graph')
 p.set_viewport_size(dict(width=375,height=800))
 for k in [0,1,4,5]:
  p.locator('nav button').nth(k).click()
  assert p.evaluate('document.documentElement.scrollWidth<=innerWidth'),k
 p.locator('nav button').nth(4).click();p.click('#lang')
 p.wait_for_selector('html[lang=fr] .verdict')
 assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
 print('errors',errors);assert not errors
 b.close()
