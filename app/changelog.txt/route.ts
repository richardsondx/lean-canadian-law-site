import { changelogEntries } from "@/lib/data";
export const dynamic = "force-static";
export async function GET() {
  const lines = ["LEAN CANADIAN LAW: CHANGELOG", "The dated record of what changed in the law data, the rules, and how the project is run. Source: CHANGELOG.md in https://github.com/richardsondx/lean-canadian-law", ""];
  for (const e of changelogEntries) {
    lines.push(`${e.date} · ${e.title.en} [${e.tag}]`, e.body.en, "");
  }
  return new Response(lines.join("\n"), { headers: { "content-type": "text/plain; charset=utf-8" } });
}
