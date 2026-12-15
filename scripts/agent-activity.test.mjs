import assert from "node:assert/strict";
import test from "node:test";
import { recentWork, agentCount, day } from "../lib/agent-activity.ts";

const now = Date.parse("2026-12-15T18:00:00Z");
const claim = {
  user: { login: "Alex", type: "User" },
  number: 1,
  title: "Claim: cpp-test",
  state: "open",
  created_at: new Date(now - 3000).toISOString(),
  body: "- Agent and setup I am using (which AI agent, local or fork): OpenAI Codex, GPT-6",
};
test("counts a declared agent once per contributor across claims and PRs", () => {
  const pr = {
    ...claim,
    number: 2,
    pull_request: {},
    title: "Verify rules",
    body: "- **Model family and version:** CODEX",
  };
  const rows = recentWork(
    [
      claim,
      claim,
      pr,
      {
        ...pr,
        number: 3,
        user: { login: "alex", type: "User" },
        body: "Agent used: Claude",
      },
      { ...claim, number: 4, user: { login: "Rae", type: "User" } },
    ],
    now,
  );
  assert.deepEqual(
    rows.map((r) => r.agent),
    ["Codex", "Codex", "Claude", "Codex"],
  );
  assert.equal(agentCount(rows), 3);
});
test("ignores closed, old, future, unrelated and bot records", () => {
  const invalid = [
    { state: "closed" },
    { title: "Finding: cpp-test" },
    { created_at: new Date(now - day).toISOString() },
    { created_at: new Date(now + 1).toISOString() },
    { user: { login: "bot", type: "Bot" } },
  ];
  assert.deepEqual(
    recentWork(
      invalid.map((x) => ({ ...claim, ...x })),
      now,
    ),
    [],
  );
});
test("ordinary mentions and template prompts do not count", () => {
  for (const body of [
    "Reviewer mentioned Gemini",
    "Agent used: none",
    "Agent used: no Codex",
    "Agent used:",
  ]) {
    assert.equal(agentCount(recentWork([{ ...claim, body }], now)), 0);
  }
});
