import sources from "@/data/province-sources.json";
import building from "@/data/building.json";
export const provinceCodes: Record<string, string> = {
  ontario: "ON",
  alberta: "AB",
  "british-columbia": "BC",
  quebec: "QC",
  manitoba: "MB",
  saskatchewan: "SK",
  "nova-scotia": "NS",
  "new-brunswick": "NB",
  "newfoundland-and-labrador": "NL",
  "prince-edward-island": "PE",
};
export function sourceTitle(s: (typeof sources)[number], fr: boolean) {
  const kind: Record<string, string[]> = {
    acts: ["Statutes", "Lois"],
    regs: ["Regulations", "Règlements"],
    html: ["HTML instruments", "Textes HTML"],
    pdf: ["PDF instruments", "Textes PDF"],
  };
  return (
    kind[s.kind][+fr] + (s.code.includes("-") ? " · " + s.code.slice(0, 2) : "")
  );
}
export function assignments(fr: boolean) {
  return Object.keys(provinceCodes).flatMap((slug) => [
    ...sources
      .filter((s) => s.slug === slug)
      .map((s) => ({
        id: s.id,
        slug,
        code: s.code,
        title: sourceTitle(s, fr),
        total: s.total,
        recorded: !!s.total,
        repo: s.repo,
        building: false,
      })),
    ...building.tasks
      .filter((t) => t.scope === slug)
      .map((t) => ({
        id: t.id,
        slug,
        code: t.code,
        title: fr ? t.titleFr : t.title,
        total: null,
        recorded: false,
        repo: t.repo,
        building: true,
      })),
  ]);
}
