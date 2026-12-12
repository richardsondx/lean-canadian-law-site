"use client";
import { useState } from "react";
import CopyBox from "./CopyBox";
import { useLanguage } from "./LanguageProvider";
import { dict } from "@/lib/i18n";

export default function ReleaseClaim({ text }: { text: string }) {
  const [open, setOpen] = useState(false);
  const { lang } = useLanguage();
  const t = dict[lang].common;
  return (
    <div className="release-claim">
      <button type="button" className="reveal-toggle" onClick={() => setOpen(v => !v)}>{open ? "▾" : "▸"}{" "}{t.releaseToggle}</button>
      {open && <CopyBox label={t.releasePromptLabel} text={text} />}
    </div>
  );
}
