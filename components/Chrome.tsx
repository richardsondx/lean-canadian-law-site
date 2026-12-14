"use client";
import { ResearchLibrary } from "./ResearchLibrary";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { useLanguage } from "./LanguageProvider";
import { dict } from "@/lib/i18n";
import { supporters } from "@/lib/data";

function StarMark() {
  return (
    <svg
      width="13"
      height="13"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M12 2l2.94 6.36 6.96.8-5.16 4.73 1.38 6.86L12 17.27 5.88 20.75l1.38-6.86L2.1 9.16l6.96-.8L12 2z" />
    </svg>
  );
}

function GithubMark() {
  return (
    <svg
      width="17"
      height="17"
      viewBox="0 0 16 16"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z" />
    </svg>
  );
}

export function LangToggle() {
  const { lang, setLang } = useLanguage();
  const t = dict[lang].chrome;
  return (
    <div className="lang-toggle" role="group" aria-label={t.toggleLabel}>
      <button
        type="button"
        aria-pressed={lang === "en"}
        className={lang === "en" ? "on" : ""}
        onClick={() => setLang("en")}
      >
        EN
      </button>
      <span aria-hidden="true">|</span>
      <button
        type="button"
        aria-pressed={lang === "fr"}
        className={lang === "fr" ? "on" : ""}
        onClick={() => setLang("fr")}
      >
        FR
      </button>
    </div>
  );
}

export function Header() {
  const { lang } = useLanguage();
  const t = dict[lang].chrome;
  const path = usePathname().replace(/\/$/, "") || "/";
  const fr = lang === "fr";
  const links = [
    ["/", t.navHome],
    ["/explore", fr ? "Explorer" : "Explore"],
    ["/audit", fr ? "Audit des lois" : "Law Audit"],
    ["/statutes", fr ? "Lois" : "Statutes"],
    ["/contribute", t.navContribute],
    ["/contributors", t.navLeaderboard],
    ["/about", fr ? "À propos" : "About"],
  ];
  const [open, setOpen] = useState(false);
  // While the mobile menu is open, the page behind it does not scroll.
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);
  const close = () => setOpen(false);
  return (
    <>
      <header className="nav">
        <Link href="/" className="brand">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/maple-leaf.svg" alt="" width={26} height={29} />
          <span className="wordmark">{t.siteName}</span>
        </Link>
        <div className="nav-right">
          <nav className="nav-links">
            {links.map(([url, label]) => (
              <Link
                key={url}
                href={url}
                aria-current={path === url ? "page" : undefined}
              >
                {label}
              </Link>
            ))}
            <a className="navGithub" href="https://github.com/richardsondx/lean-canadian-law" aria-label={t.footerRepo} title={t.footerRepo} target="_blank" rel="noreferrer"><GithubMark /></a>
          </nav>
          <Link className="btn library-link" href="/library">
            {fr ? "Bibliothèque" : "Law Library"}
          </Link>
          <LangToggle />
          <button
            type="button"
            className="menu-btn"
            aria-label={t.menuLabel}
            aria-expanded={open}
            onClick={() => setOpen(true)}
          >
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="M4 7h16M4 12h16M4 17h16" />
            </svg>
          </button>
        </div>
      </header>
      {open ? (
        <div
          className="mobile-menu"
          role="dialog"
          aria-modal="true"
          aria-label={t.menuLabel}
        >
          <div className="mobile-menu-top">
            <span className="brand">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/maple-leaf.svg" alt="" width={26} height={29} />
              <span className="wordmark">{t.siteName}</span>
            </span>
            <button
              type="button"
              className="menu-btn menu-close"
              aria-label={t.closeLabel}
              onClick={close}
            >
              <svg
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </div>
          <nav className="mobile-menu-links">
            {links.map(([url, label]) => (
              <Link key={url} href={url} onClick={close}>
                {label}
              </Link>
            ))}
            <Link href="/sponsors" onClick={close}>
              {t.navSupport}
            </Link>
            <Link href="/jurisdictions" onClick={close}>
              {t.navJurisdictions}
            </Link>
            <Link href="/report" onClick={close}>
              {t.navReport}
            </Link>
            <a
              href="https://github.com/richardsondx/lean-canadian-law"
              target="_blank"
              rel="noreferrer"
              onClick={close}
            >
              <GithubMark />
              <StarMark />
              <span>{t.navStar}</span>
            </a>
          </nav>
        </div>
      ) : null}
    </>
  );
}

export function Footer() {
  const { lang } = useLanguage();
  const t = dict[lang].chrome;
  return (
    <footer className="footer">
      <div className="footer-inner">
        <p className="footer-brand">{t.siteName}</p>
        <p>{t.footerText}</p>
        <nav className="footlinks">
          <Link href="/about">{lang === "fr" ? "À propos" : "About"}</Link>
          <Link href="/contributors">{t.footerLeaderboard}</Link>
          <Link href="/backers">{t.footerBackers}</Link>
          <ResearchLibrary footer />
          <Link href="/report">{t.footerReport}</Link>
          <Link href="/findings">{t.footerFindings}</Link>
          <Link href="/submissions">{t.footerSubmissions}</Link>
          <Link href="/changelog">{t.footerChangelog}</Link>
          <Link href="/faq">{t.footerFaq}</Link>
          <a
            aria-label={t.footerRepo}
            href="https://github.com/richardsondx/lean-canadian-law"
          >
            <GithubMark />
          </a>
        </nav>
        <div className="footer-sponsor" data-sponsor-slot="footer">
          {supporters.filter(
            (s) => s.tier === "Sponsor" || s.tier === "Lead Sponsor",
          ).length > 0 ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <p className="band-title" style={{ margin: 0 }}>
                {supporters.filter(
                  (s) => s.tier === "Sponsor" || s.tier === "Lead Sponsor",
                ).length === 1
                  ? t.footerSponsor
                  : t.footerSponsorPlural}
              </p>
              <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
                {supporters
                  .filter(
                    (s) => s.tier === "Sponsor" || s.tier === "Lead Sponsor",
                  )
                  .map((s) => (
                    <a
                      key={s.name}
                      href={s.link ?? s.website}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={s.name}
                      className="footer-slot footer-slot-filled"
                      style={
                        s.background
                          ? {
                              background: s.background,
                              borderColor: s.background,
                            }
                          : undefined
                      }
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={s.logo} alt={s.name} />
                    </a>
                  ))}
              </div>
            </div>
          ) : (
            <>
              <Link href="/sponsors" className="footer-slot">
                {t.footerSponsorSlot}
              </Link>
              <p className="muted" style={{ margin: 0 }}>
                {t.footerSponsor}
              </p>
            </>
          )}
        </div>
      </div>
    </footer>
  );
}
