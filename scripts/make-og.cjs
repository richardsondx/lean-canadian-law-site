const fs = require("fs");
const path = require("path");
// Renders public/og.png from the composition below. Needs a Playwright
// chromium: uses a local "playwright" package if one resolves, else the
// copy in the auren-revamp workspace. Run: node scripts/make-og.mjs is not
// possible (this file is CommonJS); run: node scripts/make-og.cjs
let chromium;
try { ({ chromium } = require("playwright")); }
catch { ({ chromium } = require("/home/hatch/workspace/auren-revamp/auren/node_modules/playwright")); }

const SITE = require("path").join(__dirname, "..");
const leafSvg = fs.readFileSync(path.join(SITE, "public/maple-leaf.svg"), "utf8");
const leafPath = leafSvg.match(/<path[^>]*>/)[0].replace('fill="#FF0000"', 'fill="#d80621"');
const registry = JSON.parse(fs.readFileSync(path.join(SITE, "data/rules-blocks.json"), "utf8"));
const totalBlocks = registry.blocks.length;
const fmt = (n) => n.toLocaleString("en-US");

const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
  * { margin:0; padding:0; box-sizing:border-box; }
  body { width:1200px; height:630px; background:#fbfbfa; color:#080d19;
    font-family:"Iowan Old Style", Baskerville, "Baskerville Old Face", Georgia, "Times New Roman", serif; }
  .frame { width:1200px; height:630px; padding:60px 76px 52px; display:flex; flex-direction:column; }
  .top { display:flex; justify-content:space-between; align-items:flex-start; }
  .top svg { height:84px; width:81px; display:block; }
  .domain { font-family:-apple-system, "Helvetica Neue", Helvetica, Arial, sans-serif; font-size:21px; font-weight:600; color:#080d19; opacity:.55; padding-top:10px; letter-spacing:.01em; }
  .hero { margin-top:auto; margin-bottom:auto; padding-bottom:26px; }
  h1 { font-size:97px; font-weight:700; letter-spacing:-0.015em; line-height:1.04; white-space:nowrap; }
  .line { margin-top:24px; font-size:47px; font-style:italic; color:#080d19; opacity:.8; }
  .rule { width:72px; height:5px; background:#d80621; border-radius:2px; margin-bottom:30px; }
  .strip { display:flex; border-top:1px solid #e4e2db; padding-top:28px; }
  .stat { flex:1; }
  .stat + .stat { border-left:1px solid #e4e2db; padding-left:34px; }
  .num { font-size:43px; font-weight:700; line-height:1.1; }
  .lab { margin-top:7px; font-family:-apple-system, "Helvetica Neue", Helvetica, Arial, sans-serif; font-size:19px; line-height:1.35; color:#080d19; opacity:.62; }
</style></head><body><div class="frame">
  <div class="top">
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="-1953 -2031 3906 4061">${leafPath}</svg>
    <div class="domain">law.nshipyard.com</div>
  </div>
  <div class="hero">
    <h1>Lean Canadian Law</h1>
    <div class="line">Canadian law, checked by Lean.</div>
  </div>
  <div class="rule"></div>
  <div class="strip">
    <div class="stat"><div class="num">${fmt(269084)}</div><div class="lab">sections of federal law</div></div>
    <div class="stat"><div class="num">${fmt(11748)}</div><div class="lab">instruments, in English and French</div></div>
    <div class="stat"><div class="num">${totalBlocks}</div><div class="lab">pieces of rules work to claim</div></div>
  </div>
</div></body></html>`;

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 2 });
  await page.setContent(html, { waitUntil: "load" });
  await page.screenshot({ path: "/tmp/og-2x.png" });
  console.log("Wrote /tmp/og-2x.png at 2400x1260. Downscale to 1200x630 into public/og.png (PIL LANCZOS) to finish.");
  await browser.close();
  console.log("rendered, blocks =", totalBlocks);
})();
