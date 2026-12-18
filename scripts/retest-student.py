"""Run from the site root with the development server on port 3137."""
import json
from pathlib import Path
from playwright.sync_api import sync_playwright

directory = Path('audits/student-test')
before = json.loads((directory/'evidence.json').read_text())
data = json.loads(Path('public/meaning-tables.json').read_text())
rows = {r['id']:r for r in data['rules']+data['readings']}
out = []
with sync_playwright() as p:
    browser = p.chromium.launch(channel='chrome')
    page = browser.new_page(viewport=dict(width=390,height=844))
    page.set_default_timeout(30000)
    page.set_default_navigation_timeout(90000)
    payload=Path('public/meaning-tables.json').read_bytes()
    page.route('**/meaning-data/tables.json', lambda r:r.fulfill(body=payload,content_type='application/json'))
    # Hold the registry and the verification snapshot fixed throughout the comparison.
    page.route('**/semantic/coverage.json',lambda r:r.abort())
    page.route('**/site-data/site-data.json',lambda r:r.abort())
    for prior in before:
        row=rows[prior['id']]
        page.goto(prior['url'], wait_until='domcontentloaded')
        page.wait_for_function('id=>document.querySelector(".meaningLab select")?.value===id',arg=row['id'])
        lab=page.locator('.meaningLab')
        record=dict(id=row['id'], rule=row['rule'],url=prior['url'],
            heading=lab.locator('h3').first.inner_text(),intro=lab.locator('.guideIntro').inner_text(),
            lesson=lab.locator('.lessonBody').inner_text())
        refs=lab.locator('.lawContext details')
        assert refs.count()==len(row['context'])
        record['context']=[]
        for i in range(refs.count()):
            entry=refs.nth(i)
            if not entry.evaluate('e=>e.open'):
                entry.locator('summary').click()
                record['context'].append(entry.inner_text())
                entry.locator('summary').click()
            else:
                record['context'].append(entry.inner_text())
        exercise=lab.locator('details.lessonExercise')
        if exercise.count() and not exercise.evaluate('e=>e.open'):
            exercise.locator('summary').click()
        buttons=lab.locator('.lessonExercise button')
        for i in range(buttons.count()):
            buttons.nth(i).click()
            record['feedback'+str(i)]=lab.locator('.lessonExercise [role=status]').inner_text()
        record['changedLesson']=lab.locator('.lessonBody').inner_text()
        if row['rule'] in ('OASP-2-ALLOWANCE','CC-742.4-1','CC-20','CC-215-3','CC-737-2-a'):
            lab.screenshot(path=str(directory/(row['rule']+'-public.png')))
        panel=lab.locator('.lessonInputs')
        if panel.count():
            if not panel.evaluate('e=>e.open'):
                panel.locator('summary').click()
            record['questions']=lab.locator('legend').all_inner_texts()
            assert len(record['questions'])==len(row['labels'])
            btn=lab.locator('.compareFacts button').first
            btn.click()
            record['example']=lab.locator('.guideOutcome').inner_text()
            btn.click()
            for j in range(len(row['labels'])):
                lab.locator('.guideFact').nth(j).locator('button').nth(1).click()
            record['allNo']=lab.locator('.guideOutcome').inner_text()
        elif row['bits']:
            assert 'Missing context' in lab.locator('.lessonType').inner_text()
            record['paused']=True
        record['overflow']=page.evaluate('document.documentElement.scrollWidth-innerWidth')
        out.append(record)
        print(row['rule'],flush=True)
    browser.close()
(directory/'public.json').write_text(json.dumps(out,indent=2,ensure_ascii=False))
