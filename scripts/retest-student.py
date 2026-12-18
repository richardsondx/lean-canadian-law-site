"""Run from the site root with the development server on port 3137."""
import json
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

directory = Path('audits/student-test')
before = json.loads((directory/'evidence.json').read_text())
before += json.loads((directory/'holdout-before.json').read_text())
assert len({r['id'] for r in before})==80
data = json.loads(Path('public/meaning-tables.json').read_text())
rows = {r['id']:r for r in data['rules']+data['readings']}
selected=set(sys.argv[1:])
saved=json.loads((directory/'reader.json').read_text())+json.loads((directory/'holdout.json').read_text()) if selected else []
out = []
with sync_playwright() as p:
    browser = p.chromium.launch(channel='chrome')
    page = browser.new_page(viewport=dict(width=390,height=844))
    page.set_default_timeout(60000)
    page.set_default_navigation_timeout(90000)
    payload=Path('public/meaning-tables.json').read_bytes()
    page.route('**/meaning-data/tables.json', lambda r:r.fulfill(body=payload,content_type='application/json'))
    # Hold the registry and the verification snapshot fixed throughout the comparison.
    page.route('**/semantic/coverage.json',lambda r:r.abort())
    page.route('**/site-data/site-data.json',lambda r:r.abort())
    navigated=False
    for prior in before:
        row=rows[prior['id']]
        if selected and row['rule'] not in selected:
            assert saved[len(out)]['id']==row['id']
            out.append(saved[len(out)])
            continue
        if not navigated:
            navigated=True
            page.goto(prior['url'], wait_until='domcontentloaded')
        else:
            # The library restores deep links on history navigation. Reuse the
            # loaded snapshot and verify the actual selected binding each time.
            page.evaluate("""url=>{
              history.pushState(null,"",url)
              window.dispatchEvent(new PopStateEvent("popstate"))
            }""",prior['url'])
        page.wait_for_function('id=>document.querySelector(".meaningLab select")?.value===id',arg=row['id'])
        lab=page.locator('.meaningLab')
        record=dict(id=row['id'], rule=row['rule'],url=prior['url'],
            heading=lab.locator('h3').first.inner_text(),intro=lab.locator('.guideIntro').inner_text(),
            lesson=lab.locator('.lessonBody').inner_text())
        refs=lab.locator('.lawContext > details')
        assert refs.count()==len(row['context'])
        record['context']=refs.evaluate_all("""refs=>refs.map(e=>{
            const original=e.open;
            if (!original) e.querySelector("summary").click();
            const child=e.querySelector("details");
            if(child) child.open=true;
            const text=e.innerText;
            if(child) child.open=false;
            e.open=original;
            return text;
        })""")
        record['hints']=lab.locator('.guideFact p').all_text_contents()
        record['sources']=lab.locator('.readerContext a').all_text_contents()
        exercise=lab.locator('details.lessonExercise')
        if exercise.count() and not exercise.evaluate('e=>e.open'):
            exercise.locator('summary').click()
        buttons=lab.locator('.lessonExercise button')
        for i in range(buttons.count()):
            buttons.nth(i).evaluate("e=>e.click()")
            record['feedback'+str(i)]=lab.locator('.lessonExercise [role=status]').inner_text()
        record['changedLesson']=lab.locator('.lessonBody').inner_text()
        if row['rule'] in ('OASP-2-ALLOWANCE','CC-742.4-1','CC-20','CC-215-3','CC-737-2-a'):
            lab.screenshot(path=str(directory/(row['rule']+'-reader.png')))
        panel=lab.locator('.lessonInputs')
        if panel.count():
            if not panel.evaluate('e=>e.open'):
                panel.locator('summary').click()
            record['questions']=lab.locator('legend').all_inner_texts()
            assert len(record['questions'])==len(row['labels'])
            btn=lab.locator('.compareFacts button').first
            btn.evaluate("e=>e.click()")
            assert lab.locator('.guideFact button[aria-pressed=true]').count()==len(row['labels'])
            record['example']=lab.locator('.guideOutcome').inner_text()
            btn.evaluate("e=>e.click()")
            for j in range(len(row['labels'])):
                lab.locator('.guideFact').nth(j).locator('button').nth(1).evaluate("e=>e.click()")
            assert lab.locator('.guideFact button:nth-child(2)[aria-pressed=true]').count()==len(row['labels'])
            record['allNo']=lab.locator('.guideOutcome').inner_text()
        elif row['bits']:
            assert 'Missing context' in lab.locator('.lessonType').inner_text()
            record['paused']=True
        record['overflow']=page.evaluate('document.documentElement.scrollWidth-innerWidth')
        out.append(record)
        dest='reader.json' if len(out)<=40 else 'holdout.json'
        if not selected: (directory/dest).write_text(json.dumps(out[:40] if len(out)<=40 else out[40:],indent=2,ensure_ascii=False))
        print(row['rule'],flush=True)
    browser.close()
if selected:
    assert selected <= {x['rule'] for x in out}
    for name,records in [('reader',out[:40]),('holdout',out[40:])]:
        (directory/(name+'.json')).write_text(json.dumps(records,indent=2,ensure_ascii=False))
