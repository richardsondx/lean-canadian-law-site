"use client";
import { useLanguage } from "@/components/LanguageProvider";
import { dict } from "@/lib/i18n";

// A pull request, shown as a small chip with the pull-request icon
// and its number, linking to the pull request on GitHub. Shown on a
// claim only when the record ties a pull request to that claim: no
// number on record, no chip. Inside a card that is itself a link, the
// click is stopped so the chip opens the pull request, not the card.
export default function PrBadge({ n, check }: { n: number; check?: boolean }) {
  const { lang } = useLanguage();
  const prefix = check ? (lang === "fr" ? "Vérification · " : "Check · ") : "";
  const label = `${prefix}${dict[lang].common.pullRequest} #${n}`;
  return (
    <a className="pr-badge" href={`https://github.com/richardsondx/lean-canadian-law/pull/${n}`} title={label} aria-label={label} onClick={e => e.stopPropagation()}>
      <svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M1.5 3.25a2.25 2.25 0 1 1 3 2.122v5.256a2.251 2.251 0 1 1-1.5 0V5.372A2.25 2.25 0 0 1 1.5 3.25Zm5.677-.177L9.573.677A.25.25 0 0 1 10 .854V2.5h1A2.5 2.5 0 0 1 13.5 5v5.628a2.251 2.251 0 1 1-1.5 0V5a1 1 0 0 0-1-1h-1v1.646a.25.25 0 0 1-.427.177L7.177 3.427a.25.25 0 0 1 0-.354ZM3.75 2.5a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5Zm0 9.5a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5Zm8.25.75a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5Z" /></svg>
      <span>{prefix}#{n}</span>
    </a>
  );
}
