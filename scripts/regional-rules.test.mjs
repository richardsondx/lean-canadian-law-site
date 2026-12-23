import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { test } from "node:test";
import { runInNewContext } from "node:vm";
import ts from "typescript";

const require = createRequire(import.meta.url);
const source = readFileSync(new URL("../lib/regional-tasks.ts", import.meta.url), "utf8");
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, esModuleInterop: true },
}).outputText;
const module = { exports: {} };
const imports = {
  "@/data/toronto-pilot.json": "../data/toronto-pilot.json",
  "@/data/regional-scopes.json": "../data/regional-scopes.json",
  "@/data/regional-blocks.json": "../data/regional-blocks.json",
  "@/data/building.json": "../data/building.json",
};
runInNewContext(compiled, {
  module, exports: module.exports,
  require: (name) => require(imports[name] ?? name),
});
const { blocks, writtenRuleBlocks } = module.exports;
const ontario = blocks(false, "provincial", "ontario");
const gate = (layers) => ({
  accepted: layers.map((layer) => ({ layer, digest: "a".repeat(40) })),
  work: null, next: null, blockers: [],
});
const evidence = (gates) => ({ publicFeed: true, id: "on-esa-20-2", gates, merged: [] });

test("Ontario counts all accepted Rules blocks even without individual rule counts", () => {
  assert.equal(ontario.length, 8);
  const gates = Object.fromEntries(ontario.map((t) => [t.id, gate(["text", "rules", "logic", "meaning"])]));
  assert.equal(writtenRuleBlocks(ontario, evidence(gates)), 8);
});

test("text, claims and missing receipts do not count as accepted Rules", () => {
  const gates = {
    [ontario[0].id]: gate(["text", "rules"]),
    [ontario[1].id]: { ...gate(["text"]), work: { layer: "rules" } },
  };
  assert.equal(writtenRuleBlocks(ontario, evidence(gates)), 1);
});
