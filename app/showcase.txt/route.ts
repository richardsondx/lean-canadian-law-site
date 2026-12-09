
import { showcaseBrief } from "@/lib/briefs";
export const dynamic = "force-static";
export async function GET() {
  return new Response(showcaseBrief() + "\n", { headers: { "content-type": "text/plain; charset=utf-8" } });
}
