// Run after npm run build. Validate the snapshot against the exported routes.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";

const json = file => JSON.parse(readFileSync(file, "utf8"));
const { blocks, blocksSummary, jurisdictions } = json("data/progress.json");
const files = json("data/rule-files.json");
const home = readFileSync("out/index.html", "utf8");
const check = route => assert(existsSync("out/" + route + "index.html"), route);
for (const page of ["", "about/", "statutes/", "explore/", "audit/", "contribute/", "library/", "sponsors/"]) check(page);
assert(!existsSync("out/stats/index.html"));
assert.equal(blocks.length, blocksSummary.total);
for (const block of blocks) {
  for (const action of ["", "write/", "judge/", "lift/", "meaning/"]) check("b/" + block.id + "/" + action);
  const dir = "out/b/" + block.id + "/";
  const html = readFileSync(dir + "index.html", "utf8");
  assert(html.includes('id="agent"') && html.includes('class="copybox"'), block.id);
  assert(!html.includes("Copy PR template"), block.id);
  assert(readFileSync(dir + "write/index.html", "utf8").includes("/b/" + block.id + "/#agent"), block.id);
  if (block.status === "done") {
    assert(files.includes(block.id), block.id);
    const meaningHref = `href="/b/${block.id}/meaning/"`;
    assert(home.includes(meaningHref), block.id + " Meaning tile");
    assert(html.includes(meaningHref), block.id + " Meaning task link");
    const task = readFileSync(dir + "meaning/index.html", "utf8");
    assert(task.includes('id="meaning-agent-title"') && task.includes("Layer 4 · Meaning — " + block.id), block.id + " Meaning prompt");
  }
}
for (const {slug} of jurisdictions) check("jurisdictions/" + slug + "/");
for (const id of files) {
  const rows = json("out/rules/" + id + ".json");
  assert(rows.length && rows.every(r => r.id && r.statement && Array.isArray(r.conditions) && Array.isArray(r.overrides)), id);
}
console.log("Checked", blocks.length, "blocks,", files.length, "rule files and", jurisdictions.length, "jurisdictions.");
const codes = new Set(json("data/acts.json").map(a => a.code));
for(const [source, edges] of Object.entries(json("data/connections.json"))) {
  assert(codes.has(source), source);
  for(const [target,n] of Object.entries(edges)) assert(codes.has(target) && target!==source && n>0,source+" → "+target);
}
for(const [id,topics] of Object.entries(json("data/paths.json"))) {
  const rules=json("out/rules/"+id+".json");
  for(const [section] of topics) assert(rules.some(r=>r.provision===section || r.provision.split("(")[0]===section),id+" § "+section);
}

const thumbnails = new Set();
for (const route of Object.keys(json("data/previews-social.json"))) {
  const path = route === "home" ? "" : route + "/";
  const html = readFileSync("out/" + path + "index.html", "utf8").split("<body")[0];
  const image = "social/" + route + ".png";
  for (const tag of ["og:image", "twitter:image"]) {
    assert(html.includes(`"${tag}" content="https://law.nshipyard.com/${image}"`), route + " " + tag);
  }
  const png = readFileSync("out/" + image);
  assert(png.readUInt32BE(16) === 1200 && png.readUInt32BE(20) === 630, image);
  thumbnails.add(png.toString("base64"));
}
assert.equal(thumbnails.size, Object.keys(json("data/previews-social.json")).length);
console.log("Checked", thumbnails.size, "unique social thumbnails.");

const history = json("data/law-dates.json");
const candidates = json("data/audit.json")[1];
assert(!candidates.some(row => row[1] === "H-5.8"));
assert.equal(history.historical.filter(row => row[1] === "H-5.8").length, 6);
assert.equal(history.laws["H-5.8"].baseline.fr.status, "repealed");
assert.equal(history.laws["H-5.8"].baseline.en.status, "repealed");
for (const event of history.events.filter(event => event.kind === "correction")) {
  assert(!readFileSync("out/audit/index.html", "utf8").includes(event.title.en));
  for (const route of ["report", "changelog", "contribute"]) {
    assert(readFileSync("out/" + route + "/index.html", "utf8").includes(event.title.en), route);
  }
}
console.log("Checked audit history, bilingual repeal status and correction pages.");

check("contribute/guide/");
const contribute = readFileSync("out/contribute/index.html", "utf8");
assert.match(contribute, /id="layers"[\s\S]*id="steps"[\s\S]*id="project-corrections"/);
assert.doesNotMatch(contribute, /id="(?:federal-map|layer3|meaning-task)"|Tasks by Act/);
assert(contribute.includes('href="/contribute/guide/"'));
const guide = readFileSync("out/contribute/guide/index.html", "utf8");
for (const anchor of ["tracks", "api"]) assert(guide.includes('id="' + anchor + '"'));
console.log("Checked the contribution grid, instructions and guide links.");
