from playwright.sync_api import sync_playwright
from pathlib import Path
import json
with sync_playwright() as w:
 b=w.chromium.launch(channel='chrome',headless=True)
 page=b.new_page()
 errors=[]
 page.on("pageerror",lambda e:errors.append(str(e)))
 page.goto(Path("Federal-Library.html").resolve().as_uri())
 page.wait_for_selector('#list button',timeout=12000)
 for i,n in enumerate([10595,218,101,4815]):
  page.locator('nav button').nth(i).click()
  page.wait_for_function('(n)=>document.querySelector("#msg").textContent.replace(/[^0-9]/g,"")==String(n)',arg=n)
  print(i,page.locator('#msg').inner_text(),flush=True)
  page.locator('#next').click();page.locator('#prev').click()
  if i==2:
   for k,count in page.evaluate("meta.tables").items():
    page.select_option('#filter',k)
    page.wait_for_function('([k,n])=>choice===k && rows.length===n && !document.querySelector("#q").disabled',arg=[k,count])
   print('All datasets loaded')
  if i==0:
   for q in ['CC-2-MD','cpp-admin-core','ei-benefit-repayment']:
    page.fill('#q',q);page.wait_for_timeout(500);print(q,page.locator('#msg').inner_text());assert page.locator('#list button').count()
 page.click('#lang');page.select_option('#filter','Regulations');page.wait_for_timeout(350)
 print(page.locator('#msg').inner_text())
 page.set_viewport_size({'width':380,'height':800})
 for i in range(4):
  page.locator('nav button').nth(i).click();page.wait_for_timeout(200)
  assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
 print(errors);assert not errors
 b.close()
