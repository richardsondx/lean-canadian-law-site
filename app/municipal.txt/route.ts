import board from "@/data/building.json";
export const dynamic = "force-static";

export function GET() {
  const scope = board.tasks
    .filter((t) => t.layer === 1)
    .map((t) => [t.id, t.sourceDoc, t.issuerUrl, t.brief].join("\n"))
    .join("\n\n");
  return new Response(
    `Municipal building codes · local review only

Do not reserve tasks, write Lean, open issues or publish. All board statuses
are unverified planning records. Only review the two national tasks below.
The briefs describe future implementation work.

Confirm permission, edition and effective dates before reading. If evidence
is missing, return questions. Do not infer adoption from the national model.
Record the source URL, SHA-256, clause, page and bounding box. Use deterministic
extraction for structure, numbers, units and tables. Do not transcribe tables.
Flag exceptions and disagreements. Return a local report with citations only.

Before release, require two independent model families to agree and a third
family to judge the reading against the source before writing Lean. Check for
contradictions, nonsensical outcomes, nonfunctional rules and incoherence.
Require human review and a checked revision before marking anything verified.

${scope}
`,
    { headers: { "Content-Type": "text/plain; charset=utf-8" } },
  );
}
