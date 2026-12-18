"use client";
import { createContext, useContext, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { dict, blockTitle, jurName, type Lang } from "@/lib/i18n";
import { blocks, jurisdictions } from "@/lib/data";

import pages from "@/data/previews-social.json";
import { pageCopy } from "@/lib/meta";

const KEY = "lcl-lang";
const Ctx = createContext<{ lang: Lang; setLang: (l: Lang) => void }>({ lang: "en", setLang: () => {} });
export const useLanguage = () => useContext(Ctx);

function metaFor(pathname: string, lang: Lang): { title: string; desc: string } {
  const m = dict[lang].meta;
  const key=pathname.replace(/^\/|\/$/g,"")||"home";
  if (key === "bills" || key.startsWith("bills/")) {
    const name = lang === "fr" ? "Projets de loi · Expérience" : "Bills · Experiment";
    return {title: (key.endsWith("c-22") ? "C-22 · " : "") + name, desc: lang === "fr" ? "Comparer des amendements et tester un projet avec votre agent." : "Compare amendments and test a bill with your own agent."};
  }
  if (key.startsWith("library/")) return {title:(lang==="fr"?"Bibliothèque":"Law Library")+" · "+(key.endsWith("municipal")?"Municipal":"Provincial"),desc:m.jurisdictionDesc};
  if (key==="workshop") return {title:lang==="fr"?"Atelier de contribution":"Contributor workshop",desc:m.jurisdictionDesc};
  if (["municipal","provincial","library/municipal","library/provincial"].includes(key)) {
    const title = key.endsWith("municipal") ? (lang==="fr"?"Codes du bâtiment municipaux":"Municipal building codes") : (lang==="fr"?"Droit provincial":"Provincial law");
    return {title: title+" · Lean Canadian Law",desc: m.jurisdictionDesc};
  }
  if(Object.hasOwn(pages,key))return pageCopy(key as keyof typeof pages,lang);
  if(key==="leaderboard")return pageCopy("contributors",lang);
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
      const saved = (pathname.startsWith("/bills/") && new URLSearchParams(location.search).get("lang")) || window.localStorage.getItem(KEY);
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
