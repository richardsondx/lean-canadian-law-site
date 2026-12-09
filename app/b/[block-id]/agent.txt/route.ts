
import { blocks } from "@/lib/data";
import { blockBrief } from "@/lib/briefs";
export const dynamic = "force-static";
export function generateStaticParams() { return blocks.map(b => ({ "block-id": b.id })); }
export async function GET(_req: Request, { params }: { params: Promise<{ "block-id": string }> }) {
  const { "block-id": id } = await params;
  const b = blocks.find(x => x.id === id);
  if (!b) return new Response("Block not found.\n", { status: 404, headers: { "content-type": "text/plain; charset=utf-8" } });
  return new Response(blockBrief(b) + "\n", { headers: { "content-type": "text/plain; charset=utf-8" } });
}
