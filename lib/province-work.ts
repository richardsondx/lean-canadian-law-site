import sources from "@/data/province-sources.json";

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
