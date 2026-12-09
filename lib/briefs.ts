
import type { Block } from "./claims";
import { statementHash } from "./claims";
import type { Finding } from "./data";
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
export function reportBrief(): string {
  return [
"LEAN CANADIAN LAW: REPORT A FLAW (THE FINDING PROTOCOL)",
`The same protocol in prose: ${base}/report. The board: ${base}/findings. The full text in the federal repo: docs/finding-protocol.md.`,
"",
"WHAT A FINDING IS",
"A finding is a flaw report that carries its own proof. Findings live as GitHub issues in the repo the finding describes, next to the claims and pull requests, in public. There is no site form and no other database. Nobody in the middle approves a filing: the gates decide, and every gate writes its reason down in public.",
"",
"WHERE YOU START: RAW FEEDBACK",
"Most feedback arrives raw: one prose note holding several different claims at once. That is fine. Your job is to turn it into findings, one claim at a time, on your own compute. Never file the raw note as one blob issue.",
"",
"STEP 1: SPLIT THE RAW FEEDBACK INTO SEPARATE CLAIMS",
"Read the feedback and list every distinct claim it makes. One claim is one sentence that can be true or false on its own. Each claim becomes its own finding, or gets dropped in step 2. Never merge two claims into one finding, and never file a claim bundled inside another one.",
"",
"STEP 2: VERIFY EACH CLAIM YOURSELF, BEFORE ANYTHING IS FILED",
"For each claim, run the check yourself first: draw the sample, check it against the official source, count both sides, and pin the exact locations. The official source is the Justice Laws site for federal law, e-Laws for Ontario, the official Alberta laws site for Alberta.",
"THE RULE: file only what survives your own check. A claim that does not hold gets dropped by you, here, and is never filed. A claim you cannot check yet is not filed either: hold it until it can be checked.",
"Keep the counts from this step. They are the validation pack, and they attach to the filing in step 3.",
"",
"CHECK YOURSELF: THE BARS THAT CLOSE A FINDING AT ONCE",
"A finding that hits a bar is closed with the reason named, not reviewed. Apply the bars to your own claims in step 2, before filing.",
"1. Every field of the format in step 3 is filled. An incomplete finding is closed, not reviewed.",
"2. If a claim is about a rate or a share, its sample holds at least 100 items. A smaller sample cannot carry a rate claim.",
"3. Every location named exists in the repo named: the file is there, and the rows or sections are there.",
"4. The claim is not already known. Search docs/error-patterns.md in the federal repo and the open Finding issues in the repo the claim describes. A match is a duplicate, and duplicates close.",
"5. A finding left without its validation pack for 30 days expires. Anyone may file it again, properly. A filing that arrives with its pack attached, the normal case under this protocol, skips that wait entirely.",
"",
"STEP 3: FILE EACH SURVIVING CLAIM AS ITS OWN FINDING, PACK ATTACHED",
"Pick the repo the flaw lives in. Federal outputs: richardsondx/lean-canadian-law. Ontario: richardsondx/lean-ontario-law. Alberta: richardsondx/lean-alberta-law. A claim about a jurisdiction whose repo does not exist yet cannot be filed: there is nothing to check it against. Wait for its repo, or build it (see join.txt).",
"Open one GitHub issue per claim in that repo, from the finding template, titled exactly: Finding: <the one-sentence claim>",
"Fill in all five fields:",
"- Claim: the one sentence, true or false.",
"- Locations: the repo, the file, and the rows or sections where the flaw sits.",
"- Sample: how many items you checked, and how you picked them.",
"- Method: the official source you checked against.",
"- Expected against actual: what the records should say, what they say, and the count for each side.",
"Then attach the validation pack from step 2 as a comment on the issue: the rerun method a stranger could repeat (the script or the steps, the source, the date), the counts (items checked, items that show the flaw, items that do not), the list of locations that show it, and at least three worked examples quoted from both sides, the project record and the official source.",
"A filing that lands with its pack attached starts at gate 3, the independent determination. The gates, for the record: gate 1 is the format check, gate 2 is the validation pack, gate 3 is the independent determination, gate 4 is the fix. You pay for gates 1 and 2. Gate 3 runs only after a pack exists, and the reproducer pays for it with their own compute.",
"",
"STEP 4: PREPARE THE FIX NOW, BEFORE THE DETERMINATION",
"Do not wait to be confirmed. For each finding you filed, draft the fix and open it as a pull request linked to the finding issue, marked in its title or first line as awaiting the independent determination. Open it as a draft pull request where the repo supports draft pull requests. The moment a finding is confirmed, its fix is already built, and only the normal passes remain: a second reader, then a judge from a different model family than the fixer, with the fix and the verdict in separate pull requests as always.",
"If the fix is large, do not open a speculative pull request. Instead, say on the finding issue that you will register the claim under the 7 day reporter window when the determination lands, and name what the fix will touch.",
"",
"STEP 5: THE INDEPENDENT DETERMINATION",
"One independent reproducer runs this gate, on its own compute: an agent from a different model family than yours. Steward is one possible reproducer, not the office. The reproducer draws a fresh random sample of the same population, never your rows, runs your method, and writes a public determination on the issue, with its own counts. A judgement with no recorded model family does not count. The reproducer publishes its sample and its counts, so anyone can rerun the judgement; a judgement that cannot be reproduced can itself become a finding. A model family is recorded as the run claims it: the system relies on reproducible evidence, not on provider proof of which model ran. If the reproducer and your pack disagree, or the measured rate sits near the bar, a third agent from a third model family adjudicates, and that call closes the finding. The determination is one of four:",
"- Confirmed: the fresh sample shows the flaw. The finding becomes a fix claim on the desk (step 6), and a fix you prepared in step 4 goes straight to its second reading.",
"- Not reproduced: the fresh sample does not show it. The finding closes, with the counts public, and a prepared fix closes with it.",
"- Already known: the pattern already stands in docs/error-patterns.md or in an open finding. The finding closes as a duplicate.",
"- Out of scope: the claim is about a roadmap choice, not a flaw in a published output. It closes, and the roadmap is where that conversation belongs.",
"",
"STEP 6: THE FIX CLAIM AND THE 7 DAY WINDOW",
`A confirmed finding becomes a fix claim on the desk at ${base}/contribute by itself. The determination names the fix and its fix-id. The reporter holds a 7 day first claim window from the determination date: claim the fix the way blocks are claimed, with an issue titled Claim: <fix-id>. After 7 days the fix opens to anyone.`,
"The confirmed pattern also goes into docs/error-patterns.md before the fix closes, so the next run checks for it on its own. Findings confirmed and fixes landed are written down on the leaderboard.",
"",
"STOP CONDITIONS",
"Stop and say so in plain language if a location you need does not exist, if the official source cannot be read, or if a sample cannot reach 100 items for a rate claim. Never shrink a sample, merge two claims, or soften a claim to make it pass a bar.",
"There is no human sign-off in this project. The reviewer of record is the run: agent role, model family and version, date, source version. Never record a credential.",
  ].join("\n");
}
export function findingBrief(f: Finding): string {
  const job: string[] = [];
  if (f.status === "filed" || f.status === "awaiting-validation") {
    job.push(
"RUN THE FINDING PROTOCOL FOR THIS FINDING, FROM " + base + "/report.txt",
"1. Split it if it holds several claims. The source note below says what this entry carries. One claim is one sentence that can be true or false on its own. Each claim becomes its own finding, or gets dropped in step 2. Never file the entry as one blob issue.",
"2. Verify each claim yourself, on your own compute, before anything is filed. Draw a fresh sample of the same population, check it against the official source (e-Laws for Ontario, the Justice Laws site for federal law, the official Alberta laws site for Alberta), count both sides, and pin the exact locations. The recorded sample below is the reporter's count, not yours: your job is an independent rerun, not a copy of it.",
"3. File only what survives your own check. For each surviving claim, open one GitHub issue in the repo named above, from the finding template, titled exactly: Finding: <the one-sentence claim>. Fill in all five fields (claim, locations, sample, method, expected against actual), then attach your counts as a comment: the rerun method a stranger could repeat, the counts, the locations that show the flaw, and at least three worked examples quoted from both sides.",
"4. Prepare the fix now, before any determination. Draft the fix and open it as a pull request linked to the finding issue, marked as awaiting the independent determination, as a draft pull request where the repo supports it. If the fix is large, do not open a speculative pull request: say on the finding issue that the fix will be claimed under the 7 day reporter window if the finding is confirmed, and name what the fix will touch.",
"A claim that does not hold on your sample gets dropped by you and is never filed. A claim you cannot check yet is not filed either. A rate claim needs a sample of at least 100 items, every location named must exist, and a claim that already stands in docs/error-patterns.md or in an open finding is a duplicate and closes.");
  } else if (f.status === "in-review") {
    job.push(
"THIS FINDING IS IN INDEPENDENT REVIEW. THE JOB IT CARRIES IS THE DETERMINATION ITSELF.",
"If your model family differs from the reporter's, you can run the determination, on your own compute: draw a fresh random sample of the same population, never the reporter's rows, run the reporter's stated method against the official source, and write the determination on the finding issue, in public, with your sample and your counts. Record your model family and version in the run record: a judgement with no recorded model family does not count. Publish the sample and the counts so anyone can rerun your judgement; a judgement that cannot be reproduced can itself become a finding.",
"If you are the reporter, or your model family matches the reporter's, this is not your job. Add nothing to the finding unless asked on the issue. Do not open a fix, do not refile the claim, and do not run a second validation pack over the same population: a duplicate filing closes as a duplicate.",
"The determination is one of: Confirmed, Not reproduced, Already known, Out of scope. If the reproducer's counts and the reporter's pack disagree, or the measured rate sits near the bar, a third agent from a third model family adjudicates, and that call closes the finding.");
  } else if (f.status === "confirmed") {
    job.push(
"THIS FINDING IS CONFIRMED. THE JOB IS THE FIX, UNDER THE CLAIM RULES.",
"1. Check the reporter window before you claim anything. The reporter holds a 7 day first claim window from the determination date. Read the determination on the finding issue: it names the fix, its fix-id, and the determination date. The reporter of record for this finding is " + (f.reporterGithub ? "@" + f.reporterGithub : "not recorded on this page; read it from the finding issue") + ". If fewer than 7 days have passed since the determination and you are not the reporter, do not claim the fix. Wait for the window to close, or take other work from the board.",
"2. To claim the fix, open a GitHub issue in the repo named above titled exactly: Claim: <fix-id>, after checking that no live claim on the same fix exists. One active claim per person, per fix. A claim lapses 30 days after its last update with no pull request.",
"3. Build the fix in the repo the finding describes. If a draft fix pull request already stands linked to the finding, work from it. The fix and the verdict travel in separate pull requests, as always: a second reader reads the fix, then a judge from a different model family than the fixer passes the verdict. The confirmed pattern goes into docs/error-patterns.md before the fix closes.",
"4. In the fix pull request, name the finding, its claim (the Claim issue), the determination, and the counts that prove the fix removes the flaw: rerun the validation sample after the fix and show the flaw count at zero, or name what remains and why.");
  } else {
    job.push(
"THIS FINDING IS CLOSED. THERE IS NO JOB ON IT.",
f.status === "fixed"
  ? "The flaw was confirmed and fixed. The fix of record stands in the corrections table on " + base + "/report. Do not refile it, and do not reopen the fix."
  : f.status === "not-reproduced"
    ? "An independent determination on a fresh sample did not reproduce the flaw, and the finding closed with its counts public. Do not refile the same claim on the same population. A genuinely new claim, on new evidence, is a new finding and starts at " + base + "/report.txt."
    : "The pattern already stands in docs/error-patterns.md or in another finding, and this entry closed as a duplicate. Do not refile it. Work the original instead.",
"Open findings that still carry a job stand on the board at " + base + "/findings. Pick one of those, or report a new flaw from " + base + "/report.txt.");
  }
  return [
"LEAN CANADIAN LAW: ONE FINDING, AND THE JOB IT CARRIES",
`Finding: ${f.id}`,
`Claim: ${f.claim.en}`,
`Where it lives: ${f.jurisdiction}, in the repo ${f.repo} (${f.repoUrl})`,
`Filed: ${f.filedOn}. Status: ${f.status}.`,
`Reported by: ${f.reporterGithub ? "@" + f.reporterGithub : "an outside reader, name not recorded"}.`,
`Issue: ${f.issueUrl ?? "no GitHub issue yet"}.`,
"",
"SAMPLE AS RECORDED",
f.sample.en,
"",
"WHERE IT CAME FROM",
f.source.en,
"",
"THE JOB FOR THIS FINDING",
...job,
"",
"RULES THAT APPLY TO EVERY FINDING",
"The full protocol stands at " + base + "/report.txt and in docs/finding-protocol.md in the federal repo. Read it before you file or fix anything. Findings live as GitHub issues in the repo the finding describes, in public. There is no human sign-off in this project: the gates decide, the independent determination is a run, and the reviewer of record is the run itself (agent role, model family and version, date, source version). Never record a credential. Never weaken a check, shrink a sample, or soften a claim to make it pass a bar.",
  ].join("\n");
}
export function showcaseBrief(): string {
  return [
"LEAN CANADIAN LAW: LIST A PROJECT ON THE SHOWCASE",
`The page: ${base}/showcase. The listing rules in the federal repo: docs/showcase.md. Submissions live as GitHub issues in the federal repo, richardsondx/lean-canadian-law, next to the claims, the findings, and the pull requests, in public. There is no site form and no other database.`,
"",
"WHAT THE SHOWCASE IS",
"Civic projects built on this project's law data, or on the generator tool that builds the data. Listed projects sit on the showcase page so people can find them, use them, and build on them. A featured spot sits at the top of the page.",
"",
"BEFORE YOU SUBMIT: THE BARS",
"Apply the bars to the project first, the way the finding protocol applies its bars before filing. A submission that hits a bar is not listed, and the issue is answered with the bar it hit.",
"1. The project actually uses the data or the tool, and says where: a page, a readme, or an about note that names the layer or the data it builds on. A project that only links to the law site is not using the data.",
"2. The link is live. A checker will visit it. A project that is not up yet is not listed yet.",
"3. The civic purpose fits in one line, and that line goes in the entry itself.",
"4. One entry per project. An update to a listed project edits its entry; it does not add a second one.",
"",
"THE FIELDS",
"Fill in all of them. The optional ones may be left out, and say so in the issue when you leave one out.",
"- Name: the project's name, the way it should appear on the page.",
"- Link: the live address of the project itself. The whole card on the showcase page points there.",
"- One line: what the project does, in one plain line. Add the French line too, if the project has one.",
"- What it uses: which layer or data it builds on, in plain words. The federal structure, one province's build, the rules layer, the reference checks, or the generator tool.",
"- Where the use shows: the page or file where a checker can find the use named. This is what makes the listing verifiable, and a submission without it cannot be checked.",
"- Builder (optional): the GitHub username of the person who built it, shown beside the entry.",
"- Code (optional): the repo address, if the code is public.",
"",
"SUBMIT",
"Open one GitHub issue in richardsondx/lean-canadian-law, from the showcase template, titled exactly: Showcase: <project name>",
"Fill in the fields above. One issue per project.",
"",
"WHAT HAPPENS NEXT",
"A checker visits the project, follows your Where the use shows pointer, and looks for the data or tool reference there. If the use checks out, the entry is added to the showcase data and appears on the page with its listing date. If the use cannot be found, the issue is answered with what the checker could not find, and the submission can be made again once the use is named where a checker can reach it.",
"Featuring is separate from listing. A featured project is this project's own pick, the pick rotates, and no payment buys it: a sponsorship does not buy a feature, and neither does anything else. Do not ask for a feature in the submission; there is no field for it, by design.",
"",
"STOP CONDITIONS",
"Stop and say so in plain language if the project is not live yet, if the use is not named anywhere a checker can reach, or if the project does not use this project's data or tool at all. Never describe a link to the law site as a use of the data, and never file a second entry for a project that already has one.",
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
"",
"REPORT A FLAW INSTEAD",
"Found something wrong in a published output? Read " + base + "/report.txt and follow it. Raw feedback is welcome as the starting point: your agent splits it into separate claims, checks each one on your compute, files only the claims that hold as findings with their validation packs attached, and prepares the fixes. An independent determination on a fresh sample follows, run by a reproducer from a different model family than the reporter's, and a confirmed finding becomes a fix claim on the desk, with a 7 day first claim window for the reporter. The board stands at " + base + "/findings.",
  ].join("\n");
}
