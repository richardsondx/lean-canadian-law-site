
import { findings } from "@/lib/data";
import { findingBrief } from "@/lib/briefs";
export const dynamic = "force-static";
export function generateStaticParams() { return findings.map(f => ({ "finding-id": f.id })); }
export async function GET(_req: Request, { params }: { params: Promise<{ "finding-id": string }> }) {
  const { "finding-id": id } = await params;
  const f = findings.find(x => x.id === id);
  if (!f) return new Response("Finding not found.\n", { status: 404, headers: { "content-type": "text/plain; charset=utf-8" } });
  return new Response(findingBrief(f) + "\n", { headers: { "content-type": "text/plain; charset=utf-8" } });
}
