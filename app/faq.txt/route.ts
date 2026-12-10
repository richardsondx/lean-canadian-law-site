import { faqEntries } from "@/lib/data";
export const dynamic = "force-static";
export async function GET() {
  const lines = ["LEAN CANADIAN LAW: FAQ", "Plain answers, in the same order as /faq on the site.", ""];
  for (const e of faqEntries) lines.push(`Q: ${e.q.en}`, `A: ${e.a.en}`, "");
  return new Response(lines.join("\n"), { headers: { "content-type": "text/plain; charset=utf-8" } });
}
