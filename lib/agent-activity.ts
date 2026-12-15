export const repo = "richardsondx/lean-canadian-law";
export const day = 86_400_000;

export type Work = {
  login: string;
  number: number;
  title: string;
  created: number;
  pull: boolean;
  agent: string | null;
};

// Only use the contributor's declaration. Other fields often mention a
// different agent as the original drafter, a reviewer or an example.
const declaration =
  /^\s*(?:[-+]\s*)?(?:agent and (?:setup|model family) i am using|drafting agent|model family and version|agent used)(?:\s*\([^)]*\))?\s*:\s*([^\n]+)/gim;
const names = [
  "Codex",
  "Claude",
  "Gemini",
  "GPT",
  "ChatGPT",
  "Copilot",
  "DeepSeek",
  "Mistral",
  "Llama",
  "Qwen",
  "Cursor",
  "OpenCode",
  "Antigravity",
  "Muse",
  "Grok",
];
const model = new RegExp(`\\b(${names.join("|")})\\b`, "i");

function declaredAgent(body: string) {
  for (const [, value] of body.matchAll(declaration)) {
    if (/^(?:no\b|none\b|not\b|n\/a\b|e\.g\.|example\b)/i.test(value.trim()))
      continue;
    const match = value.match(model);
    if (match)
      return (
        names.find((name) => name.toLowerCase() === match[1].toLowerCase()) ??
        null
      );
  }
  return null;
}

export function agentCount(rows: Work[]) {
  return new Set(
    rows
      .filter((r) => r.agent)
      .map((r) => `${r.login.toLowerCase()}:${r.agent}`),
  ).size;
}

export function recentWork(items: unknown, now: number): Work[] {
  if (!Array.isArray(items)) throw new Error("Expected GitHub issues");
  const work = new Map<number, Work>();
  for (const item of items) {
    const login = item?.user?.login;
    const created = Date.parse(item?.created_at);
    const pull = !!item?.pull_request;
    if (
      item?.state !== "open" ||
      item.user?.type !== "User" ||
      typeof login !== "string" ||
      !/^[a-z0-9-]+$/i.test(login) ||
      !Number.isSafeInteger(item.number) ||
      item.number <= 0 ||
      typeof item.title !== "string" ||
      !(created > now - day && created <= now) ||
      (!pull && !/^(?:claim|lift):\s*\S/i.test(item.title))
    )
      continue;

    const body = String(item.body ?? "").replace(/[*_`]/g, "");
    const agent = declaredAgent(body);
    work.set(item.number, {
      login,
      number: item.number,
      title: item.title,
      created,
      pull,
      agent,
    });
  }
  return [...work.values()].sort((a, b) => b.created - a.created);
}
