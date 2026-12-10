"use client";
import { createContext, useContext, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { dict, blockTitle, jurName, type Lang } from "@/lib/i18n";
import { blocks, jurisdictions } from "@/lib/data";

const KEY = "lcl-lang";
const Ctx = createContext<{ lang: Lang; setLang: (l: Lang) => void }>({ lang: "en", setLang: () => {} });
export const useLanguage = () => useContext(Ctx);

function metaFor(pathname: string, lang: Lang): { title: string; desc: string } {
  const m = dict[lang].meta;
  if (pathname === "/" || pathname === "") return { title: m.homeTitle, desc: m.homeDesc };
  if (pathname.startsWith("/sponsors")) return { title: m.sponsorsTitle, desc: m.sponsorsDesc };
  if (pathname.startsWith("/contribute")) return { title: m.contributeTitle, desc: m.contributeDesc };
  if (pathname === "/join") return { title: m.joinTitle, desc: m.joinDesc };
  if (pathname.startsWith("/contributors") || pathname.startsWith("/leaderboard")) return { title: m.leaderboardTitle, desc: m.leaderboardDesc };
  if (pathname.startsWith("/showcase")) return { title: m.showcaseTitle, desc: m.showcaseDesc };
  if (pathname.startsWith("/stats")) return { title: m.statsTitle, desc: m.statsDesc };
  if (pathname.startsWith("/a/")) {
    const user = pathname.split("/").filter(Boolean)[1];
    return { title: `${user} · Lean Canadian Law`, desc: m.profileDesc };
  }
  if (pathname.startsWith("/b/")) {
    const id = pathname.split("/").filter(Boolean)[1];
    const b = blocks.find(x => x.id === id);
    if (b) return { title: `${blockTitle(b.id, b.title, lang)} · Lean Canadian Law`, desc: m.blockDesc };
    return { title: m.homeTitle, desc: m.blockDesc };
  }
  if (pathname === "/jurisdictions") return { title: m.jurisdictionsTitle, desc: m.jurisdictionsDesc };
  if (pathname.startsWith("/jurisdictions/")) {
    const slug = pathname.split("/").filter(Boolean)[1];
    const j = jurisdictions.find(x => x.slug === slug);
    if (j) return { title: `${jurName(j.slug, j.name, lang)} · Lean Canadian Law`, desc: m.jurisdictionDesc };
    return { title: m.homeTitle, desc: m.jurisdictionDesc };
  }
  return { title: m.homeTitle, desc: m.homeDesc };
}

export default function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");
  const pathname = usePathname() ?? "/";
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(KEY);
      if (saved === "fr" || saved === "en") setLangState(saved);
    } catch { /* storage unavailable: stay on English */ }
  }, []);
  useEffect(() => {
    document.documentElement.lang = lang;
    const { title, desc } = metaFor(pathname, lang);
    document.title = title;
    const meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute("content", desc);
  }, [lang, pathname]);
  function setLang(l: Lang) {
    setLangState(l);
    try { window.localStorage.setItem(KEY, l); } catch { /* ignore */ }
  }
  return <Ctx.Provider value={{ lang, setLang }}>{children}</Ctx.Provider>;
}
