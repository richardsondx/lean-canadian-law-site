"use client";
import { useLanguage } from "@/components/LanguageProvider";
import { statusClass } from "@/lib/data";
import { dict } from "@/lib/i18n";

// The status pill for a jurisdiction. A licence-gated jurisdiction
// ("Permission needed") also carries a small lock, so the gate reads
// at a glance on the grid, the jurisdiction page, and the report page.
export default function JurStatusPill({ status }: { status: string }) {
  const { lang } = useLanguage();
  const c = dict[lang].common;
  return (
    <span className={`status ${statusClass(status)}`}>
      {status === "Permission needed" ? (
        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true" style={{ marginRight: 5 }}>
          <rect x="4" y="11" width="16" height="10" rx="2" />
          <path d="M8 11V7a4 4 0 0 1 8 0v4" />
        </svg>
      ) : null}
      {c.jurStatus[status] ?? status}
    </span>
  );
}
