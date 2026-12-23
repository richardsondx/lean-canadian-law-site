"use client";
import { ResearchLibrary } from "./ResearchLibrary";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { useLanguage } from "./LanguageProvider";
import { dict } from "@/lib/i18n";
import { supporters } from "@/lib/data";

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
  const groups = [
    {
      label: fr ? "Explorer" : "Explore",
      items: [
        ["/explore", fr ? "Explorer" : "Explore"],
        ["/side-by-side", fr ? "La loi côte à côte" : "Law side by side"],
        ["/audit", fr ? "Audit des lois" : "Law Audit"],
        ["/bills", fr ? "Projets de loi" : "Bills"],
        ["/library", fr ? "Bibliothèque" : "Law Library"],
      ],
    },
    {
      label: t.navContribute,
      items: [
        ["/contribute", t.navContribute],
        ["/contributors", t.navLeaderboard],
      ],
    },
  ];
  const [menu, show] = useState(-1);
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    function outside(e: Event) {
      if (!(e.target as Element)?.closest?.(".topGroup")) show(-1);
    }
    function escape(e: KeyboardEvent) {
      if (e.key === "Escape") {
        if (menu >= 0)
          ref.current
            ?.querySelector<HTMLButtonElement>(
              ".topGroup button[aria-expanded=true]",
            )
            ?.focus();
        else setOpen(false);
        show(-1);
      }
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [menu]);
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
  const close = () => {
    show(-1);
    setOpen(false);
  };
  function navigation() {
    const link = (url: string, label: string) => (
      <Link
        href={url}
        key={url}
        onClick={close}
        aria-current={
          path === url ||
          (url === "/provincial" && path.startsWith("/jurisdictions/"))
            ? "page"
            : undefined
        }
      >
        {label}
      </Link>
    );
    return (
      <>
        {link("/", t.navHome)}
        {groups.map(({ label, items }, i) => (
          <div className="topGroup" key={i}>
            <button
              aria-expanded={menu === i}
              onClick={() => show(menu === i ? -1 : i)}
            >
              {label} <span aria-hidden="true">⌄</span>
            </button>
            {menu === i && (
              <div className="groupPanel">
                {items.map(([url, name]) => link(url, name))}
              </div>
            )}
          </div>
        ))}
        {link("/provincial", "Provinces")}
        {link("/about", fr ? "À propos" : "About")}
      </>
    );
  }
  return (
    <>
      <aside className="launchNotice" aria-label={fr ? "Nouveautés" : "New releases"}>
        <strong>{fr ? "Nouveau" : "New"}</strong>
        <span>{fr ? "Explorez les " : "Explore the new "}
          <Link href="/provincial/">{fr ? "pages provinciales" : "provincial pages"}</Link>
          {fr ? " et le " : " and the "}
          <Link href="/#event-title">{fr ? "défi du code municipal du bâtiment" : "Municipal Building Code challenge"}</Link> →
        </span>
      </aside>
      <header className="nav">
        <Link href="/" className="brand">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/maple-leaf.svg" alt="" width={26} height={29} />
          <span className="wordmark">{t.siteName}</span>
        </Link>
        <div className="nav-right">
          <nav className="nav-links" ref={ref}>
            {navigation()}{" "}
            <Link
              className="navGithub"
              href="/github"
              aria-label={t.footerRepo}
              title={t.footerRepo}
              aria-current={path === "/github" ? "page" : undefined}
            >
              <GithubMark />
            </Link>
          </nav>
          <Link className="btn support-link" href="/sponsors/">
            {t.navSupport}
          </Link>
          <LangToggle />
          <button
            type="button"
            className="menu-btn"
            aria-label={t.menuLabel}
            aria-expanded={open}
            onClick={() => {
              show(-1);
              setOpen(true);
            }}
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
            {navigation()}{" "}
            <Link href="/sponsors" onClick={close}>
              {t.navSupport}
            </Link>
            <Link href="/jurisdictions" onClick={close}>
              {t.navJurisdictions}
            </Link>
            <Link href="/report" onClick={close}>
              {t.navReport}
            </Link>
            <Link href="/github" onClick={close}>
              <GithubMark /> {t.footerRepo}
            </Link>
          </nav>
        </div>
      ) : null}
    </>
  );
}

export function NewsletterSection() {
  const { lang } = useLanguage();
  const t = dict[lang].chrome;
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">(
    "idle",
  );
  async function onSubscribe(e: React.FormEvent) {
    e.preventDefault();
    if (state === "sending" || state === "done") return;
    setState("sending");
    try {
      const res = await fetch("https://www.wireletter.com/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          publicationId: "cmxo48og3000013gbjj5yb0lw",
          email,
        }),
      });
      setState(res.ok ? "done" : "error");
    } catch {
      setState("error");
    }
  }
  return (
    <section className="news-section" aria-label={t.newsletterKicker}>
      <div className="news-inner">
        <div className="news-copy">
          <p className="kicker news-kicker">{t.newsletterKicker}</p>
          <h2>{t.newsletterTitle}</h2>
          <p className="sub news-sub" style={{ margin: 0 }}>
            {t.newsletterText}
          </p>
        </div>
        <div className="news-formwrap">
          {state === "done" ? (
            <p className="news-done" role="status">
              {t.newsletterDone}
            </p>
          ) : (
            <form className="news-form" onSubmit={onSubscribe}>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t.newsletterPlaceholder}
                aria-label={t.newsletterPlaceholder}
              />
              <button type="submit" disabled={state === "sending"}>
                {state === "sending" ? t.newsletterSending : t.newsletterButton}
              </button>
            </form>
          )}
          {state === "error" ? (
            <p className="news-error" role="alert">
              {t.newsletterError}
            </p>
          ) : null}
          <p className="news-powered">
            Powered by{" "}
            <a
              href="https://www.wireletter.com/?utm_source=powered-by&utm_medium=embed&utm_campaign=lean-canadian-law"
              target="_blank"
              rel="noopener noreferrer"
            >
              Wireletter
            </a>
          </p>
        </div>
      </div>
    </section>
  );
}

export function Footer() {
  const { lang } = useLanguage();
  const t = dict[lang].chrome;
  return (
    <>
      <NewsletterSection />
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
            <Link href="/github" aria-label={t.footerRepo}>
              <GithubMark />
            </Link>
          </nav>
          <div className="footer-sponsor" data-sponsor-slot="footer">
            {supporters.filter(
              (s) => s.tier === "Sponsor" || s.tier === "Lead Sponsor",
            ).length > 0 ? (
              <div
                style={{ display: "flex", flexDirection: "column", gap: 10 }}
              >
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
    </>
  );
}
