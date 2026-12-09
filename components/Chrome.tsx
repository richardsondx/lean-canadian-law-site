"use client";
import Link from "next/link";
import { useLanguage } from "./LanguageProvider";
import { dict } from "@/lib/i18n";

export function LangToggle() {
  const { lang, setLang } = useLanguage();
  const t = dict[lang].chrome;
  return (
    <div className="lang-toggle" role="group" aria-label={t.toggleLabel}>
      <button type="button" aria-pressed={lang === "en"} className={lang === "en" ? "on" : ""} onClick={() => setLang("en")}>EN</button>
      <button type="button" aria-pressed={lang === "fr"} className={lang === "fr" ? "on" : ""} onClick={() => setLang("fr")}>FR</button>
    </div>
  );
}

export function Header() {
  const { lang } = useLanguage();
  const t = dict[lang].chrome;
  return (<>
    <div className="trust-bar"><span className="dot" /> {t.trust}</div>
    <header className="nav">
      <Link href="/" className="brand">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/maple-leaf.svg" alt="" width={26} height={29} />
        <span className="wordmark">Lean Canadian Law</span>
        <span className="badge">Le droit canadien en Lean</span>
      </Link>
      <div className="nav-right">
        <nav className="nav-links">
          <Link href="/contribute">{t.navContribute}</Link>
          <Link href="/leaderboard">{t.navLeaderboard}</Link>
          <Link href="/sponsors">{t.navSponsors}</Link>
        </nav>
        <LangToggle />
      </div>
    </header>
  </>);
}

export function Footer() {
  const { lang } = useLanguage();
  const t = dict[lang].chrome;
  return (
    <footer className="footer">
      <div className="footer-inner">
        <p className="footer-brand">Lean Canadian Law / Le droit canadien en Lean</p>
        <p>{t.footerText}</p>
        <p><Link href="/contribute">{t.footerDesk}</Link> · <Link href="/sponsors">{t.footerTiers}</Link> · <Link href="/leaderboard">{t.footerLeaderboard}</Link> · <a href="https://github.com/richardsondx/lean-canadian-law">{t.footerRepo}</a></p>
        <div data-sponsor-slot="footer"><p className="muted">{t.footerSponsor}</p></div>
      </div>
    </footer>
  );
}
