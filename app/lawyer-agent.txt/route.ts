import { lawyerAgentBrief } from "@/lib/briefs";
export const dynamic = "force-static";
export async function GET() {
  return new Response(lawyerAgentBrief() + "\n", { headers: { "content-type": "text/plain; charset=utf-8" } });
}
