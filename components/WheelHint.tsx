"use client";
import { useState } from "react";

export function useWheelHint() {
  const [hint, setHint] = useState("");
  function label(title: string, selected = false) {
    return {
      tabIndex: 0,
      "aria-label": title,
      style: { cursor: "help" },
      fill: (hint ? hint === title : selected) ? "#b83716" : "#625d54",
      onMouseEnter: () => setHint(title),
      onMouseLeave: () => setHint(""),
      onFocus: () => setHint(title),
      onBlur: () => setHint(""),
      onKeyDown: (event: React.KeyboardEvent) => {
        if (event.key === "Escape") setHint("");
      },
    };
  }
  const overlay = hint && (
    <foreignObject x="-125" y="-52" width="250" height="104" pointerEvents="none" aria-hidden="true">
      <div className="wheelHint"><span>{hint}</span></div>
    </foreignObject>
  );
  return { label, overlay };
}
