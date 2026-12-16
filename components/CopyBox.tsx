"use client";
import { useState } from "react";
import { useLanguage } from "./LanguageProvider";
import { dict } from "@/lib/i18n";
export default function CopyBox({ text, label, compact, buttonLabel }: { text: string; buttonLabel?: string; label?: string; compact?: boolean }) {
  const [done, setDone] = useState(false);
  const { lang } = useLanguage();
  const t = dict[lang].common;
  async function copy() {
    try { await navigator.clipboard.writeText(text); } catch {
      const ta = document.createElement("textarea"); ta.value = text; document.body.appendChild(ta); ta.select(); document.execCommand("copy"); ta.remove();
    }
    setDone(true); setTimeout(() => setDone(false), 2000);
  }
  return (
    <div className={compact ? "copybox compact" : "copybox"}>
      {label ? <p className="copybox-label">{label}</p> : null}
      <div className="copybox-row">
        <code>{text}</code>
        <button type="button" onClick={copy} aria-live="polite">{done ? t.copied : buttonLabel ?? t.copy}</button>
      </div>
    </div>
  );
}
