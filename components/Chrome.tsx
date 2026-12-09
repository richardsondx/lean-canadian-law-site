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
          <Link href="/join">{t.navJoin}</Link>
          <Link href="/contribute">{t.navContribute}</Link>
          <Link href="/jurisdictions">{t.navJurisdictions}</Link>
          <Link href="/leaderboard">{t.navLeaderboard}</Link>
          <Link href="/sponsors">{t.navSponsors}</Link>
          <Link href="/report">{t.navReport}</Link>
          <a className="gh-link" href="https://github.com/richardsondx/lean-canadian-law" target="_blank" rel="noreferrer" aria-label={t.navGithub}>
            <svg width="17" height="17" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z"/></svg>
            <span>{t.navGithub}</span>
          </a>
        </nav>
        <div className="nav-actions">
          <Link href="/join" className="btn secondary nav-btn">{t.navConnect}</Link>
          <Link href="/sponsors" className="btn red nav-btn">{t.navSupport}</Link>
        </div>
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
        <p><Link href="/contribute">{t.footerDesk}</Link> · <Link href="/jurisdictions">{t.navJurisdictions}</Link> · <Link href="/sponsors">{t.footerTiers}</Link> · <Link href="/leaderboard">{t.footerLeaderboard}</Link> · <Link href="/backers">{t.footerBackers}</Link> · <Link href="/report">{t.footerReport}</Link> · <Link href="/findings">{t.footerFindings}</Link> · <a href="https://github.com/richardsondx/lean-canadian-law">{t.footerRepo}</a></p>
        <div data-sponsor-slot="footer"><p className="muted">{t.footerSponsor}</p></div>
      </div>
    </footer>
  );
}
