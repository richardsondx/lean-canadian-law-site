#!/usr/bin/env python3
"""Render helper for scripts/site-check.mjs.

Opens a short list of pages in a real browser (Playwright Chromium) at a
desktop width and a phone width. For each page it reports sideways scroll
(the page wider than the screen) and page errors (script errors and
console errors). Avatar pictures come from github.com and may fail to
load in a sandboxed network; a failed picture is not a page error, so
resource load failures are ignored and only script errors count.

Input:  python3 site-check-render.py <base-url> <page1,page2,...>
Output: one JSON object on stdout: { "<page>": {"overflow": [...widths],
        "errors": ["..."] } }
"""
import json
import os
import re
import sys
from urllib.parse import urlparse

WIDTHS = [1440, 390]


def launch_options():
    """Use the machine's web proxy when one is configured, so an https
    address can be reached from a sandboxed network. Local addresses
    bypass it."""
    proxy_url = os.environ.get("HTTPS_PROXY") or os.environ.get("https_proxy")
    opts = {"args": ["--disable-features=LocalNetworkAccessChecks"]}
    if proxy_url:
        u = urlparse(proxy_url)
        proxy = {"server": f"{u.scheme}://{u.hostname}:{u.port}", "bypass": "localhost,127.0.0.1"}
        if u.username:
            proxy["username"] = u.username
        if u.password:
            proxy["password"] = u.password
        opts["proxy"] = proxy
    else:
        opts["args"].append("--no-proxy-server")
    return opts


def main() -> int:
    base = sys.argv[1].rstrip("/")
    pages = [p for p in sys.argv[2].split(",") if p]
    results = {}
    try:
        from playwright.sync_api import sync_playwright
    except Exception as exc:  # tool missing: say so, in plain words
        print(json.dumps({"toolError": f"the browser tool was not found on this machine ({exc})"}))
        return 0

    with sync_playwright() as pw:
        browser = pw.chromium.launch(**launch_options())
        for page_path in pages:
            entry = {"overflow": [], "errors": [], "mixed": []}
            for width in WIDTHS:
                ctx = browser.new_context(viewport={"width": width, "height": 900})
                page = ctx.new_page()
                errors = []
                mixed = []

                def on_console(msg, errors=errors, mixed=mixed):
                    if "Mixed Content" in msg.text:
                        m = re.search(r"insecure[^']*'([^']+)'", msg.text) or re.search(r"(http://\S+)", msg.text)
                        if m:
                            mixed.append(m.group(1))
                    if msg.type == "error" and "Failed to load resource" not in msg.text:
                        errors.append(msg.text[:160])

                def on_request(req, mixed=mixed):
                    # An https page asking for anything over plain http is
                    # mixed content, whatever the console wording is.
                    if base.startswith("https") and req.url.startswith("http://"):
                        mixed.append(req.url)

                def on_pageerror(err, errors=errors):
                    errors.append(str(err)[:160])

                page.on("console", on_console)
                page.on("request", on_request)
                page.on("pageerror", on_pageerror)
                try:
                    page.goto(base + page_path, wait_until="load", timeout=30000)
                    page.wait_for_timeout(700)
                    wider = page.evaluate(
                        "() => document.documentElement.scrollWidth > window.innerWidth + 1"
                    )
                    if wider:
                        entry["overflow"].append(width)
                except Exception as exc:
                    errors.append(f"the page did not open ({str(exc)[:120]})")
                entry["errors"].extend(f"at {width}px: {e}" for e in errors)
                entry["mixed"].extend(mixed)
                ctx.close()
            entry["mixed"] = sorted(set(entry["mixed"]))
            results[page_path] = entry
        browser.close()
    print(json.dumps(results))
    return 0


if __name__ == "__main__":
    sys.exit(main())
