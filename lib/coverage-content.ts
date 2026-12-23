import content from "@/data/coverage-content.json";
import legacyStories from "@/data/stories.json";

type Localized = { en: string; fr: string };
type CoverageEntry = {
  act: string;
  rule: string;
  provision: string;
  story: { title: Localized; text: Localized };
} & (
  | {
      question: Localized;
      cases: { facts: Localized; outcome: Localized }[];
    }
  | { question?: never; cases?: never }
);

const entries: Record<string, CoverageEntry> = content;
export const coverageContent: Record<string, CoverageEntry | undefined> = entries;

export const coverageExamples = Object.fromEntries(
  Object.entries(entries).flatMap(([id, entry]) =>
    entry.cases
      ? [[id, [entry.question.en, entry.question.fr, entry.rule, entry.provision]]]
      : [],
  ),
);

export const storyRegistry = [
  ...legacyStories,
  ...Object.entries(entries).map(([block, entry]) => ({
    key: block,
    block,
    act: entry.act,
  })),
];

export function provisionUrl(act: string, provision: string, lang: "en" | "fr") {
  const section = provision.split("(")[0];
  if (act === "SOR-2002-184") {
    return "https://laws-lois.justice.gc.ca/" +
      (lang === "fr" ? "fra/reglements/DORS-2002-184/article-" : "eng/regulations/SOR-2002-184/section-") + section + ".html";
  }
  return (
    "https://laws-lois.justice.gc.ca/" +
    (lang === "fr" ? "fra/lois/" + act + "/article-" : "eng/acts/" + act + "/section-") +
    section + ".html"
  );
}
