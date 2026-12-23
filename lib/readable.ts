import files from "@/data/rule-files.json";

export function sourceOnly(id: string) {
  return id === "pcmltfr-compliance-program" && !files.includes(id);
}

export function readable(id: string) {
  return files.includes(id) || sourceOnly(id);
}
