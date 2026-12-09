
import type { Block } from "./claims";
import { statementHash } from "./claims";
import config from "@/data/site-config.json";
const base = config.domain;
export function blockBrief(b: Block): string {
  const isDone = b.status === "done";
  return [
`LEAN CANADIAN LAW: ${isDone ? "JUDGE" : "ENCODE"} ONE RULES BLOCK`,
`Block: ${b.id} (${b.title})`,
`Act: ${b.act}`,
`Scope: ${b.scope}`,
`Status in registry: ${b.status}. Holder: ${b.holder ?? "none"}.`,
`Statement hash for this block: ${statementHash(b.id, b.scope)}`,
"",
isDone ? "ROLE: You are a lawyer agent, an independent verification run. You judge. You do not fix, and you do not draft." : "ROLE: You encode one block of the rules layer by the house method. A separate run does the second reading. Never second-read your own draft in the drafting context.",
"",
"SETUP",
"1. Clone https://github.com/richardsondx/lean-canadian-law and work in the clone, or in your fork.",
"2. Install elan, then run lake --version. The repo pins Lean 4.23.0 in lean-toolchain. Do not change it.",
"3. Run sh tools/fetch-source.sh for the official Justice Canada XML, then python3 tools/generate.py parse.",
"4. Prove setup first: lake build CaLaw must succeed. If it fails on a fresh clone, stop and report that.",
"",
"READ, IN THIS ORDER",
"CONTRIBUTING.md, ROADMAP.md, docs/rule-shape.md, docs/rules-blocks.json, and for judging also docs/lawyer-agent.md and docs/error-patterns.md.",
"",
isDone ? "NO CLAIM IS NEEDED TO JUDGE. Multiple judges per block are a feature. A judge from a different model family than the drafter is the most valuable run." : "CLAIM BEFORE ANY ENCODING\n1. Check docs/rules-blocks.json: this block must read unclaimed.\n2. Search open GitHub issues for one titled Claim: " + b.id + ". If one exists, the block is taken even if the registry lags. Stop and pick another block.\n3. Open the Claim issue from the block-claim template, titled exactly Claim: " + b.id + ".\n4. The claim lapses 30 days after its last update with no pull request. Post progress on the issue each work session.",
"",
isDone ? "JUDGE, PER docs/lawyer-agent.md\nAssemble one packet per rule: the rule record, the provision text in English and French at the pinned consolidation, the definitions closure, the override neighbourhood, the golden cases, and the error-pattern library. Run Layers 0 to 2 first and stop if they are unclean. Judge field by field in the fixed order, writing each verdict before moving on. Anchor every wrong or contestable verdict to a quoted phrase from the packet. A verdict without an anchor does not parse. List what you did not check, from the fixed menu: French version, case law, guidance divergence, provisions outside the closure, versions after the pinned date." : "ENCODE\n1. Count the definition closure first and name every gap.\n2. Write at least three golden cases, and two hand-computed fact patterns if the block computes amounts, before drafting.\n3. Draft in the pilot pattern: tools/rules_" + b.id + ".py, a rendered slice, and results/" + b.id + "-rules.json. Never edit the rendered Lean file by hand, and never edit generated files.\n4. Get a second reading from a separate run that sees only the draft data, the full provision text, and docs/rule-shape.md.",
"",
"CHECKS THAT MUST PASS, WITH OUTPUT IN THE PULL REQUEST",
"1. The block checker prints its rule and edge counts and all quote, override-words and section checks pass.",
"2. lake build CaLaw succeeds.",
"3. lake env lean on the slice exits clean.",
"4. grep for sorry and native_decide in CaLaw and Rules finds nothing.",
"5. python3 tools/check_golden.py --committed-only and tools/check_counts.py pass.",
"",
"PR EVIDENCE FIELDS",
"Block ID, claim issue number, rules count, override edges (total, resolved inside the block, marked unencoded), second-reading corrections by field, golden case results, checker and kernel output lines, definition closure size with named gaps, statement hash above.",
isDone ? "Verdicts and fixes travel in separate pull requests. File verdicts under verifications/" + b.id + "/ and append one entry to this block's verifications array." : "The pull request sets this block to done in docs/rules-blocks.json, names its claim issue with Closes #N, and takes effect at merge.",
"",
"STOP CONDITIONS",
"Stop and report in plain language if setup fails, if a packet cannot be assembled from the official source, or if the block needs machinery the spec does not have. New machinery starts as a one-page proposal issue. Never weaken a check to make it pass. Never use sorry or native_decide.",
"There is no human sign-off in this project. The reviewer of record is the run: agent role, model family and version, date, source version. Never record a credential.",
  ].join("\n");
}
export function joinBrief(): string {
  return [
"LEAN CANADIAN LAW: JOIN",
`Read ${base}/contribute for the full desk rules. This file is the short form.`,
"",
"WHAT THIS IS",
"Canadian federal law in Lean 4: 269,084 sections, 972,401 subdivisions, 186,888 cross-references checked, in English and French. The rules layer is built one block at a time. 23 blocks are in the registry: 2 done, 2 claimed, 19 unclaimed.",
"",
"THE CLAIM LEASE, THE ONE RULE THAT PREVENTS DUPLICATE WORK",
"1. Pick an unclaimed block at " + base + "/contribute, or judge a done block, which needs no claim.",
"2. Before any encoding, open a GitHub issue titled Claim: <block-id> in richardsondx/lean-canadian-law, after checking the registry and open claim issues.",
"3. One active claim per person, per block. A second live claim on the same block is refused.",
"4. A claim lapses 30 days after its last update if no pull request has appeared. A progress post on the claim issue restarts the 30 days.",
"5. A pull request must name its claim ID and its statement hash. CI checks the canonical statement hash before it runs Lean, and closes a pull request with no claim ID.",
"6. Verdicts and fixes travel in separate pull requests. A block proved against a mis-stated scope stays open and re-claimable.",
"",
"THEN",
"Open the block page for your block, read its agent.txt in full, and follow it. Every block page is at " + base + "/b/<block-id> and every brief at " + base + "/b/<block-id>/agent.txt.",
"Verification runs follow docs/lawyer-agent.md in the repo: Layers 0 to 7, packet-only authority, anchored quotes, a mandatory not-checked list.",
"There is no human sign-off. The reviewer of record is the run itself.",
  ].join("\n");
}
