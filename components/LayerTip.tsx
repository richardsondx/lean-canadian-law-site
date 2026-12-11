"use client";
import { useState } from "react";
import { useLanguage } from "@/components/LanguageProvider";
import { dict } from "@/lib/i18n";

// A small info icon at the far right of a layer header. The bubble
// opens on hover, on keyboard focus, and on tap (the click toggles it,
// which is what makes it work on phones). It says two things only:
// what the layer is, and what it enables.
export default function LayerTip({ layer }: { layer: 1 | 2 | 3 | 4 }) {
  const { lang } = useLanguage();
  const d = dict[lang].design;
  const [open, setOpen] = useState(false);
  const isText = [d.tip1Is, d.tip2Is, d.tip3Is, d.tip4Is][layer - 1];
  const enablesText = [d.tip1Enables, d.tip2Enables, d.tip3Enables, d.tip4Enables][layer - 1];
  return (
    <span className={`layer-tip${open ? " open" : ""}`}>
      <button type="button" className="layer-tip-btn" aria-label={d.tipAbout} aria-expanded={open} onClick={() => setOpen(o => !o)}>
        <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><circle cx="6" cy="6" r="5.2" fill="none" stroke="currentColor" strokeWidth="1.3" /><line x1="6" y1="5.4" x2="6" y2="8.8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /><circle cx="6" cy="3.4" r="0.95" fill="currentColor" /></svg>
      </button>
      <span className="layer-tip-bubble" role="tooltip">
        <span className="layer-tip-line"><strong>{d.tipWhatIs}</strong> {isText}</span>
        <span className="layer-tip-line"><strong>{d.tipEnables}</strong> {enablesText}</span>
      </span>
    </span>
  );
}
