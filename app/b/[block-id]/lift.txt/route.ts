import { blocks } from "@/lib/data";
import { liftBrief } from "@/lib/briefs";
export const dynamic = "force-static";
export function generateStaticParams() { return blocks.filter(b => b.status === "done").map(b => ({ "block-id": b.id })); }
export async function GET(_req: Request, { params }: { params: Promise<{ "block-id": string }> }) {
  const { "block-id": id } = await params;
  const b = blocks.find(x => x.id === id);
  if (!b || b.status !== "done") return new Response("This block is not done yet, so it has no lift brief.\n", { status: 404, headers: { "content-type": "text/plain; charset=utf-8" } });
  return new Response(liftBrief(b) + "\n", { headers: { "content-type": "text/plain; charset=utf-8" } });
}
