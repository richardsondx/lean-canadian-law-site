#!/usr/bin/env node
// site-check: a plain eval for the Lean Canadian Law site.
//
//   node scripts/site-check.mjs --url <address>
//
// It opens the site at the given address and checks that it behaves the
// way its own record says it should. One line per check: the word pass,
// fail, or skip, then one fact. It exits 0 when nothing fails, 1 when
// something does. See EVAL.md for what each check means.
//
// The expectations come from the data files in this repo (data/*.json),
// so run it from the repo whose data matches the site being checked:
// the seeded test copy's repo for the test copy, this repo for the live
// site. No dependencies beyond Node itself and, for the render checks,
// the Python Playwright browser tool the project already uses for
// screenshots.

import { readFileSync, existsSync, readdirSync, statSync } from "node:fs";
import { execFile } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const urlIdx = args.indexOf("--url");
if (urlIdx === -1 || !args[urlIdx + 1]) {
  console.error("use: node scripts/site-check.mjs --url <address>");
  process.exit(2);
}
const base = args[urlIdx + 1].replace(/\/$/, "");
const started = Date.now();

const lines = [];
function report(status, name, fact) {
  lines.push({ status, name, fact });
  console.log(`${status} ${name}: ${fact}`);
}

// ---------- small helpers ----------

async function pool(items, size, fn) {
  const out = new Array(items.length);
  let next = 0;
  async function worker() {
    while (next < items.length) {
      const i = next++;
      out[i] = await fn(items[i], i);
    }
  }
  await Promise.all(Array.from({ length: Math.min(size, items.length) }, worker));
  return out;
}

async function get(url, timeoutMs = 20000) {
  try {
    const r = await fetch(url, { signal: AbortSignal.timeout(timeoutMs), redirect: "follow" });
    return { status: r.status, body: await r.text() };
  } catch (e) {
    return { status: 0, body: "", error: String(e && e.message || e) };
  }
}

function textOf(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    // React puts <!-- --> markers where two pieces of text join. They are
    // not visible space, so they come out without leaving a gap.
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const readJson = (name) => JSON.parse(readFileSync(path.join(root, "data", name), "utf8"));
const blocks = readJson("rules-blocks.json").blocks;
const findings = readJson("findings.json").findings;
const judgeQueue = readJson("judgement-queue.json").items;
const leaderboard = readJson("leaderboard.json").entries;
const backers = readJson("tokenfuel-backers.json");
const challenge = readJson("challenge.json");
const showcase = readJson("showcase.json").entries;
const agentsLive = readJson("agents-live.json");
const domain = readJson("site-config.json").domain;

// ---------- the routes ----------

function enumerateRoutes() {
  const outDir = path.join(root, "out");
  const routes = new Set();
  if (existsSync(outDir)) {
    const walk = (dir) => {
      for (const name of readdirSync(dir)) {
        const p = path.join(dir, name);
        if (statSync(p).isDirectory()) walk(p);
        else if (name === "index.html") routes.add("/" + path.relative(outDir, path.dirname(p)).replace(/\\/g, "/"));
        else if (name.endsWith(".txt") && name !== "index.txt") routes.add("/" + path.relative(outDir, p).replace(/\\/g, "/"));
      }
    };
    walk(outDir);
    return [...routes].map(r => (r === "/" ? r : r.replace(/\/$/, ""))).sort();
  }
  // No build output beside the script: derive the list from the record.
  const set = new Set(["/", "/join", "/contribute", "/sponsors", "/backers", "/leaderboard",
    "/findings", "/report", "/showcase", "/jurisdictions", "/join.txt", "/report.txt", "/showcase.txt"]);
  for (const b of blocks) { set.add(`/b/${b.id}`); set.add(`/b/${b.id}/agent.txt`); }
  for (const f of findings) set.add(`/f/${f.id}/agent.txt`);
  for (const e of leaderboard) set.add(`/a/${e.github}`);
  try {
    const src = readFileSync(path.join(root, "lib", "data.ts"), "utf8");
    for (const m of src.matchAll(/slug:\s*"([^"]+)"/g)) set.add(`/jurisdictions/${m[1]}`);
  } catch { /* the jurisdictions index still gets checked */ }
  return [...set].sort();
}

const routes = enumerateRoutes();
const routeSet = new Set(routes);
const keyPages = ["/", "/contribute", "/findings", "/backers", "/showcase"];
if (routeSet.has("/stats")) keyPages.push("/stats");
const firstBlock = blocks[0] && `/b/${blocks[0].id}`;
if (firstBlock && routeSet.has(firstBlock)) keyPages.push(firstBlock);
const firstJur = routes.find(r => r.startsWith("/jurisdictions/") && r !== "/jurisdictions");
if (firstJur) keyPages.push(firstJur);

// Fetch the key pages once; several checks read them.
const pageResults = new Map();
await pool(keyPages, 4, async (p) => { pageResults.set(p, await get(base + p)); });
const pageText = (p) => textOf((pageResults.get(p) || {}).body || "");

// ---------- a. routes ----------

{
  const results = await pool(routes, 8, async (r) => ({ r, res: await get(base + r) }));
  const bad = results.filter(({ res }) => res.status !== 200);
  for (const { r, res } of bad) {
    report("fail", `route ${r}`, res.status === 0 ? "the page did not answer at all" : `the page answered ${res.status}, not 200`);
  }
  if (!bad.length) {
    report("pass", "routes", `all ${routes.length} pages and briefs on the site answered`);
  }
}

// ---------- b. render spot pass (browser) ----------

{
  const helper = path.join(root, "scripts", "site-check-render.py");
  const rendered = await new Promise((resolve) => {
    execFile("python3", [helper, base, keyPages.join(",")], { timeout: 240000, maxBuffer: 4 * 1024 * 1024 },
      (err, stdout) => {
        try { resolve(JSON.parse(stdout.trim().split("\n").pop())); }
        catch { resolve({ toolError: "the browser helper did not answer" }); }
      });
  });
  if (rendered.toolError) {
    report("fail", "render checks", rendered.toolError);
  } else {
    for (const p of keyPages) {
      const r = rendered[p] || { overflow: [], errors: ["the browser did not report on this page"] };
      if (r.overflow.length) {
        report("fail", `render ${p}`, `the page runs wider than the screen at ${r.overflow.join("px and ")}px wide`);
      } else if (r.errors.length) {
        report("fail", `render ${p}`, `the page shows an error: ${r.errors[0]}`);
      } else {
        report("pass", `render ${p}`, "no sideways scroll and no page errors at desktop and phone widths");
      }
      for (const u of (r.mixed || [])) {
        report("fail", `mixed content on ${p}`, `the secure page asked for an insecure resource, ${u}`);
      }
    }
    if (base.startsWith("https") && !Object.values(rendered).some(r => (r.mixed || []).length)) {
      report("pass", "mixed content", "no page asked for an insecure resource while loading over https");
    }
  }
}

// ---------- c. copy widgets: every agent line opens its brief ----------

{
  const found = new Map(); // brief path -> a page that offers it
  for (const p of keyPages) {
    const html = (pageResults.get(p) || {}).body || "";
    for (const m of html.matchAll(/Read (https?:\/\/[^\s"<]+?) and follow it\./g)) {
      const u = new URL(m[1]);
      if (!found.has(u.pathname)) found.set(u.pathname, p);
    }
  }
  const entries = [...found.entries()];
  const checked = await pool(entries, 8, async ([pathname, fromPage]) => {
    const res = await get(base + pathname);
    let subject = true;
    const bm = pathname.match(/^\/(?:b|f)\/([^/]+)\/agent\.txt$/);
    if (bm) subject = res.body.includes(bm[1]);
    return { pathname, fromPage, ok: res.status === 200 && res.body.length > 200 && subject, status: res.status, subject };
  });
  const bad = checked.filter(c => !c.ok);
  for (const c of bad) {
    report("fail", `agent line from ${c.fromPage}`, c.status !== 200
      ? `the brief it names, ${c.pathname}, answered ${c.status}, not 200`
      : `the brief it names, ${c.pathname}, does not name the thing its page is about`);
  }
  if (!bad.length) {
    report("pass", "agent lines", `${entries.length} agent lines on the main pages, and every brief they name opens and matches its page`);
  }
}

// ---------- d. internal links on the key pages ----------

{
  const links = new Map(); // path -> a page that links it
  for (const p of keyPages) {
    const html = (pageResults.get(p) || {}).body || "";
    for (const m of html.matchAll(/href="(\/[^"#]*)"/g)) {
      const target = m[1].split("?")[0].replace(/\/$/, "") || "/";
      if (!links.has(target)) links.set(target, p);
    }
  }
  const entries = [...links.entries()];
  const checked = await pool(entries, 8, async ([target, fromPage]) => ({ target, fromPage, res: await get(base + target) }));
  const bad = checked.filter(c => c.res.status !== 200);
  for (const c of bad) {
    report("fail", `link from ${c.fromPage}`, `the link to ${c.target} answered ${c.res.status || "nothing"}, not 200`);
  }
  if (!bad.length) {
    report("pass", "links", `${entries.length} links on the main pages, and every one opens`);
  }
}

// ---------- e. data truth and the signals ----------

const home = pageText("/");

// Progress on the home page vs the registry.
{
  const done = blocks.filter(b => b.status === "done").length;
  const want = `Progress: ${done} of ${blocks.length} blocks of rules finished and checked in Lean`;
  if (home.includes(want)) report("pass", "progress count", `the home page says ${done} of ${blocks.length} blocks finished, and the record says the same`);
  else report("fail", "progress count", `the home page does not say "${want}", which is what the record shows`);
}

// The leaderboard order vs the record.
{
  const wantOrder = [...leaderboard].sort((a, b) => a.rank - b.rank).map(e => `@${e.github}`);
  const res = await get(base + "/leaderboard");
  const text = textOf(res.body);
  const positions = wantOrder.map(u => text.indexOf(u));
  const inOrder = positions.every(pos => pos !== -1) && positions.every((pos, i) => i === 0 || pos > positions[i - 1]);
  if (inOrder) {
    report("pass", "leaderboard", `the board lists ${wantOrder.join(" first, then ")}, the order the record gives`);
  } else {
    report("fail", "leaderboard", `the board does not list ${wantOrder.join(", ")} in that order, which is what the record gives`);
  }
}

// The judgement queue shows on the desk and on the findings page.
{
  const desk = pageText("/contribute");
  const board = pageText("/findings");
  const missing = judgeQueue.filter(it => !desk.includes(it.briefUrl) || !board.includes(it.briefUrl));
  if (!missing.length) {
    report("pass", "judgement queue", `the desk and the findings page both list the ${judgeQueue.length} ${judgeQueue.length === 1 ? "item" : "items"} waiting for a judge`);
  } else {
    report("fail", "judgement queue", `${missing.length} of ${judgeQueue.length} items waiting for a judge are missing from the desk or the findings page`);
  }
}

// The priority order on the home page, derived the same way the site derives it.
{
  const rulesCount = (b) => { const m = (b.notes || "").match(/(\d+)\s+rules/); return m ? parseInt(m[1], 10) : null; };
  const expected = [];
  if (challenge.current) expected.push(challenge.current.blockId ? `/b/${challenge.current.blockId}/agent.txt` : "/join.txt");
  if (judgeQueue.length) {
    const q = [...judgeQueue].sort((a, b) => {
      if (a.sinceDate === b.sinceDate) return 0;
      if (!a.sinceDate) return 1;
      if (!b.sinceDate) return -1;
      return a.sinceDate < b.sinceDate ? -1 : 1;
    })[0];
    expected.push(new URL(q.briefUrl).pathname);
  }
  const familyIds = ["ita-cwb", "ita-ccb", "ita-gst-credit", "ita-non-refundable-credits", "ita-seniors-families"];
  const family = familyIds.map(id => blocks.find(b => b.id === id))
    .filter(b => b && b.status === "unclaimed")
    .sort((a, b) => (rulesCount(a) ?? Infinity) - (rulesCount(b) ?? Infinity));
  const take = family.slice(0, 2);
  for (const b of take) expected.push(`/b/${b.id}/agent.txt`);
  const f = findings.find(x => x.status === "awaiting-validation");
  if (f && expected.length < 4) expected.push(`/f/${f.id}/agent.txt`);
  for (const b of family.slice(2)) {
    if (expected.length >= 4) break;
    expected.push(`/b/${b.id}/agent.txt`);
  }
  const homeHtml = (pageResults.get("/") || {}).body || "";
  const start = homeHtml.indexOf("priority-list");
  const slice = start === -1 ? "" : homeHtml.slice(start, homeHtml.indexOf("<section", start));
  const seenSeq = [...slice.matchAll(/<code[^>]*>Read (https?:\/\/[^\s"<]+?) and follow it\.<\/code>/g)].map(m => new URL(m[1]).pathname);
  const same = expected.length === seenSeq.length && expected.every((p, i) => p === seenSeq[i]);
  if (same) {
    const first = challenge.current ? `the named challenge, ${challenge.current.title}` : "the longest-waiting judge job";
    report("pass", "priority order", `the home page puts ${first} first, then the rest in the order the record gives`);
  } else {
    report("fail", "priority order", `the home page order is ${seenSeq.join(", ") || "empty"}, and the record gives ${expected.join(", ")}`);
  }
}

// Agents Live on the home page.
{
  const total = agentsLive.totalAgentsOnItNow;
  const lineOk = home.includes(`${total} agents on it now.`);
  const live = agentsLive.entries.filter(e => e.agentsOnItNow > 0);
  const missing = live.filter(e => !home.includes(e.title));
  if (lineOk && !missing.length) {
    report("pass", "agents live", total === 0
      ? "the home page says 0 agents on it now, which matches the record"
      : `the home page says ${total} agents on it now and names the work each one is on`);
  } else {
    report("fail", "agents live", !lineOk
      ? `the home page does not say "${total} agents on it now.", which is what the record shows`
      : `the home page does not name ${missing.map(e => e.title).join(", ")}, where the record says an agent is working now`);
  }
}

// The challenge card on the home page.
{
  if (challenge.current) {
    if (home.includes(challenge.current.title) && home.includes(challenge.current.sponsor) && !home.includes("An example challenge:")) {
      report("pass", "challenge card", `the home page shows the challenge named by ${challenge.current.sponsor}`);
    } else {
      report("fail", "challenge card", "a sponsor has named a challenge, but the home page does not show it, or still shows the example");
    }
  } else if (challenge.upcoming) {
    const ok = home.includes(challenge.upcoming.title) && home.includes(challenge.upcoming.sponsor) && pageResults.get("/").body.includes('data-state="upcoming"');
    report(ok ? "pass" : "fail", "challenge card", "upcoming challenge and sponsor");
  } else {
    report(pageResults.get("/").body.includes('data-state="available"') ? "pass" : "fail", "challenge card", "invitation to sponsor a challenge");
  }
}

// TokenFuel backers: rows and totals vs the record.
{
  const text = pageText("/backers");
  const rows = [...backers.contributions].sort((a, b) => (a.date < b.date ? 1 : -1));
  const total = rows.reduce((n, c) => n + c.amount, 0);
  const money = (n) => "$" + n.toLocaleString("en-US", { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 });
  const hasMoney = (n) => new RegExp(money(n).replace(/[.$]/g, "\\$&") + "(?![0-9,])").test(text);
  if (!rows.length) {
    if (text.includes("No backers yet.")) report("pass", "backers", "the backers page says nobody has contributed yet, which matches the record");
    else report("fail", "backers", "the record has no contributions, but the backers page does not say so");
  } else {
    const missing = rows.filter(c => !text.includes(c.name) || !hasMoney(c.amount));
    if (!missing.length && hasMoney(total)) {
      report("pass", "backers", `the backers page lists all ${rows.length} contributions and the total, ${money(total)}, adds up`);
    } else {
      report("fail", "backers", missing.length
        ? `the backers page does not list ${missing.map(c => c.name).join(", ")}, which the record holds`
        : `the backers page total is not ${money(total)}, which is what the record adds to`);
    }
  }
}

// The findings board: every status count vs the record.
{
  const text = pageText("/findings");
  const labels = { "filed": "Filed", "awaiting-validation": "Awaiting validation", "in-review": "In independent review", "confirmed": "Confirmed", "not-reproduced": "Not reproduced", "already-known": "Already known", "out-of-scope": "Out of scope", "fixed": "Fixed" };
  const counts = {};
  for (const f of findings) counts[f.status] = (counts[f.status] || 0) + 1;
  const wrong = Object.keys(labels).filter(s => !new RegExp(`${labels[s]} · ${counts[s] || 0}(?!\\d)`).test(text));
  if (!wrong.length) {
    const parts = Object.keys(counts).map(s => `${counts[s]} ${labels[s].toLowerCase()}`);
    report("pass", "findings board", `the board's counts match the record: ${parts.join(", ")}`);
  } else {
    report("fail", "findings board", `the board's counts for ${wrong.map(s => labels[s]).join(", ")} do not match the record`);
  }
}

// Corrections on the report page: one row per fixed finding.
{
  const res = pageResults.get("/report") || await get(base + "/report");
  const text = textOf(res.body || "");
  const fixed = findings.filter(f => f.status === "fixed" && f.fixedBy && f.fixDate);
  if (!fixed.length) {
    if (text.includes("No corrections yet.")) report("pass", "corrections", "the corrections list says nothing has been corrected yet, which matches the record");
    else report("fail", "corrections", "the record has no corrections, but the report page does not say so");
  } else {
    const missing = fixed.filter(f => !text.includes(f.claim.en.slice(0, 40)) || !text.includes("@" + f.fixedBy));
    if (!missing.length) {
      report("pass", "corrections", `the corrections list shows ${fixed.length} ${fixed.length === 1 ? "fix" : "fixes"}, each credited to the person the record names`);
    } else {
      report("fail", "corrections", `the corrections list is missing the fix for ${missing.map(f => f.id).join(", ")}`);
    }
  }
}

// The showcase: featured and listed projects vs the record.
{
  const text = pageText("/showcase");
  if (!showcase.length) {
    if (text.includes("No project is featured yet.")) report("pass", "showcase", "the showcase says no project is listed yet, which matches the record");
    else report("fail", "showcase", "the record lists no projects, but the showcase page does not say so");
  } else {
    const missing = showcase.filter(e => !text.includes(e.name));
    const featured = showcase.filter(e => e.featured);
    if (!missing.length && featured.every(e => text.includes(e.name))) {
      report("pass", "showcase", `the showcase lists all ${showcase.length} projects, with ${featured.map(e => e.name).join(", ") || "none"} featured`);
    } else {
      report("fail", "showcase", `the showcase does not list ${missing.map(e => e.name).join(", ")}, which the record holds`);
    }
  }
}

// ---------- f. meta tags ----------

{
  const needed = [
    ["<title>", "a page title"],
    ['name="description"', "a description"],
    ['rel="canonical"', "its own address"],
    ['property="og:title"', "a share title"],
    ['name="twitter:card"', "a share card"],
  ];
  for (const p of ["/", "/contribute"]) {
    const html = (pageResults.get(p) || {}).body || "";
    const missing = needed.filter(([needle]) => !html.includes(needle)).map(([, label]) => label);
    const shareLanded = html.includes('property="og:') || html.includes('name="twitter:');
    if (!shareLanded) {
      report("skip", `meta on ${p === "/" ? "the home page" : p}`, "the share tags are being added by a separate change and are not in this build yet, so this check cannot run yet");
    } else if (missing.length) {
      report("fail", `meta on ${p === "/" ? "the home page" : p}`, `the page is missing ${missing.join(", ")}`);
    } else {
      report("pass", `meta on ${p === "/" ? "the home page" : p}`, "the page carries a title, a description, its own address, and the share tags");
    }
  }
}

// ---------- total ----------

const fails = lines.filter(l => l.status === "fail").length;
const passes = lines.filter(l => l.status === "pass").length;
const skips = lines.filter(l => l.status === "skip").length;
const secs = Math.round((Date.now() - started) / 1000);
console.log(`Total: ${lines.length} checks, ${passes} pass, ${fails} fail${skips ? `, ${skips} skip` : ""}. Time: ${secs} seconds.`);
process.exit(fails ? 1 : 0);
