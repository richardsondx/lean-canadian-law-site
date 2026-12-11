import { municipalBrief } from "@/lib/briefs";
export const dynamic = "force-static";
export async function GET() {
  return new Response(municipalBrief() + "\n", { headers: { "content-type": "text/plain; charset=utf-8" } });
}
