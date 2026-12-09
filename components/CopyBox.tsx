
"use client";
import { useState } from "react";
export default function CopyBox({ text, label }: { text: string; label?: string }) {
  const [done, setDone] = useState(false);
  async function copy() {
    try { await navigator.clipboard.writeText(text); } catch {
      const ta = document.createElement("textarea"); ta.value = text; document.body.appendChild(ta); ta.select(); document.execCommand("copy"); ta.remove();
    }
    setDone(true); setTimeout(() => setDone(false), 2000);
  }
  return (
    <div className="copybox">
      {label ? <p className="copybox-label">{label}</p> : null}
      <div className="copybox-row">
        <code>{text}</code>
        <button type="button" onClick={copy} aria-live="polite">{done ? "Copied" : "Copy"}</button>
      </div>
    </div>
  );
}
