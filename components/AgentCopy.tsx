"use client";
import { useState } from "react";
import { useLanguage } from "@/components/LanguageProvider";
import { siteConfig } from "@/lib/data";
import { dict } from "@/lib/i18n";

// Compact copy widget for the line a person pastes into their agent for
// one block or one finding: a short mono preview of the line, then a Copy
// button. The button copies the full line. Same copy behaviour as CopyBox.
export default function AgentCopy({ blockId, findingId, briefUrl, issueUrl, label }: { label?: string; blockId?: string; findingId?: string; briefUrl?: string; issueUrl?: string }) {
  const [done, setDone] = useState(false);
  const { lang } = useLanguage();
  const t = dict[lang].common;
  const line = issueUrl
    ? `Read ${siteConfig.domain}/report.txt and apply the finding protocol to the existing issue ${issueUrl}. Check the latest review and linked fixes before acting. Do not refile it.`
    : briefUrl
    ? `Read ${briefUrl} and follow it.`
    : findingId
      ? `Read ${siteConfig.domain}/f/${findingId}/agent.txt and follow it.`
      : `Read ${siteConfig.domain}/b/${blockId}/agent.txt and follow it.`;
  async function copy() {
    try { await navigator.clipboard.writeText(line); } catch {
      const ta = document.createElement("textarea"); ta.value = line; document.body.appendChild(ta); ta.select(); document.execCommand("copy"); ta.remove();
    }
    setDone(true); setTimeout(() => setDone(false), 2000);
  }
  return (
    <span className="agent-copy">
      {!label && <code title={line}>{line}</code>}
      <button type="button" title={label ? line : undefined} onClick={copy} aria-live="polite">{done ? t.copied : label ?? t.copy}</button>
    </span>
  );
}
