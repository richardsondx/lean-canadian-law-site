"""Run against a served export or deployment. Only the browser sees simulated faults."""
import json
from pathlib import Path
import sys
from playwright.sync_api import sync_playwright

base = sys.argv[1].rstrip("/")
snapshot = json.loads(Path("data/coverage-snapshot.json").read_text())
expected = {b["block"]: [b["verified"], b["encoded"]] for b in snapshot["coverage"]}
complete = sum(v == n for v, n in expected.values())
report = {"schema": "calaw-semantic-coverage/2", "blocks": snapshot["coverage"],
          "totals": dict(verified=sum(v for v, n in expected.values()),
                         encoded=sum(n for v, n in expected.values()))}


def check(browser, case, task=False):
    p = browser.new_page(java_script_enabled=case != "static",
                         viewport={"width": 390 if task else 1280, "height": 850})
    errors, hits, network = [], [], []
    suffixes = ("/semantic/coverage.json", "/site-data.json")
    p.on("response", lambda r: network.append([r.url, r.status]) if r.url.endswith(suffixes) else None)
    p.on("requestfailed", lambda r: network.append([r.url, r.failure]) if r.url.endswith(suffixes) else None)
    p.on("pageerror", lambda error: errors.append(str(error)))

    def intercept(route):
        url = route.request.url
        if url.endswith("/semantic/coverage.json"):
            hits.append("proof")
            if case in ("abort", "both-down"):
                return route.abort()
            if case == "503":
                return route.fulfill(status=503, body="unavailable")
            if case == "malformed":
                return route.fulfill(content_type="application/json", body="{")
            if case == "stale":
                old = json.loads(json.dumps(report))
                cwb = next(b for b in old["blocks"] if b["block"] == "ita-cwb")
                old["totals"]["verified"] -= cwb["verified"] - 27
                cwb["verified"] = 27
                return route.fulfill(json=old)
        if url.endswith("/site-data.json"):
            hits.append("feed")
            if case in ("feed-down", "both-down"):
                return route.abort()
        if case == "stale" and "api.github.com/" in url:
            return route.fulfill(json={"sha": snapshot["sha"], "commit": {"committer": {"date": snapshot["date"]}}})
        return route.continue_()

    p.route("**/*", intercept)
    p.goto(base + ("/b/ita-cwb/meaning/" if task else "/"), wait_until="domcontentloaded")
    status = p.locator("[data-coverage]").first
    mode = "live" if case == "normal" else "snapshot"
    if case != "static":
        if case == "normal":
            p.locator('[data-coverage="live"]').first.wait_for(timeout=25000)
        p.wait_for_load_state("networkidle", timeout=35000)
        if case == "both-down":
            assert sum(isinstance(code, str) for _, code in network) >= 2, network
        assert {"proof", "feed"} <= set(hits), hits
    assert status.get_attribute("data-coverage") == mode, (case, status.inner_text())
    assert snapshot["sha"] in status.locator("a").get_attribute("href")
    assert snapshot["date"][:10] in status.inner_text()
    if mode == "snapshot":
        assert "paused" in status.inner_text()
    if task:
        assert "42 / 42" in p.locator("aside").inner_text()
        assert p.locator("#agent").count() == int(mode == "live")
    else:
        tiles = p.locator("#layer4 a.tile-link").evaluate_all(
            """els => els.map(e => [e.pathname.split('/')[2],
            e.querySelector('.btile-count').textContent.split(' ')[0].split('/').map(Number)])""")
        assert len(tiles) == len(expected) and dict(tiles) == expected, (case, len(tiles))
        text = p.locator("#layer4").inner_text()
        assert f"{complete} / {len(expected)} eligible blocks verified" in text
        if mode == "snapshot":
            assert "Finish these blocks first" not in text
    assert not errors, errors
    print(json.dumps(dict(url=p.url, browser=browser.version, case=case,
                          fixture={"malformed": "{", "stale": "ita-cwb 27/42"}.get(case),
                          queue=p.get_by_text("Finish these blocks first", exact=True).count(), task=task, status=status.inner_text(), hits=hits, network=network,
                          rows=None if task else dict(tiles), prompt=bool(p.locator("#agent").count()))), flush=True)
    p.close()


def reconnect(browser):
    page = browser.new_page()
    page.clock.install()
    page.goto(base + "/b/ita-cwb/meaning/", wait_until="domcontentloaded")
    states = []

    def observe(mode):
        page.locator(f'[data-coverage="{mode}"]').wait_for(timeout=25000)
        prompt = page.locator("#agent").count()
        assert prompt == int(mode == "live")
        states.append([mode, prompt])

    observe("live")
    page.route("**/site-data.json", lambda route: route.abort())
    with page.expect_event("requestfailed", predicate=lambda r: r.url.endswith("/site-data.json")):
        page.clock.fast_forward(901000)
    observe("snapshot")
    page.unroute("**/site-data.json")
    page.context.set_offline(True)
    page.wait_for_function("!navigator.onLine")
    page.context.set_offline(False)
    observe("live")
    page.context.set_offline(True)
    observe("snapshot")
    page.context.set_offline(False)
    observe("live")
    print(json.dumps(dict(case="expiry-and-reconnect", states=states)), flush=True)
    page.close()


with sync_playwright() as pw:
    browser = pw.chromium.launch(channel="chrome")
    cases = ["normal", "abort", "503", "malformed", "stale", "feed-down", "both-down"]
    for scenario in ["static", *cases]:
        check(browser, scenario)
    for scenario in cases:
        check(browser, scenario, task=True)
    reconnect(browser)
    browser.close()
