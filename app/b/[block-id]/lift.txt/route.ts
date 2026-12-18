import snapshot from "@/data/coverage-snapshot.json";
import type { FederalPicture } from "@/lib/data";
import { blocks, siteConfig } from "@/lib/data";
import { liftBrief } from "@/lib/briefs";
export const dynamic = "force-static";
export function generateStaticParams() { return blocks.map(b => ({ "block-id": b.id })); }
export async function GET(_req: Request, { params }: { params: Promise<{ "block-id": string }> }) {
  const { "block-id": id } = await params;
  const b = blocks.find(x => x.id === id);
  if (!b) return new Response("Block not found.\n", { status: 404, headers: { "content-type": "text/plain; charset=utf-8" } });
  if (b.status !== "done") return new Response([
    "LEAN CANADIAN LAW: LIFT ONE RULES BLOCK INTO TYPED LOGIC",
    `Block: ${b.id} (${b.title})`,
    "",
    "This task is not open yet, because the block's rules are not finished.",
    "The open task for this block is writing the rules.",
    `Its brief: ${siteConfig.domain}/b/${b.id}/agent.txt`,
    "",
  ].join("\n"), { headers: { "content-type": "text/plain; charset=utf-8" } });
  const picture = snapshot.registry.federalPicture as unknown as FederalPicture;
  const stage = picture.blockStages[id];
  if (stage === "logic-lifted" || stage === "bilingual-m3-verified") {
    return new Response(`Layer 3 complete for ${id}. Do not claim or repeat this lift.\n`, {
      headers: { "content-type": "text/plain; charset=utf-8" },
    });
  }
  return new Response(liftBrief(b) + "\n", { headers: { "content-type": "text/plain; charset=utf-8" } });
}
