"use client";
import { useEffect, useState } from "react";
import { useLanguage } from "@/components/LanguageProvider";
import { flagSrc } from "@/lib/data";
import { useSiteData } from "@/lib/site-data";
import { dict, fill, jurName, flagAlt } from "@/lib/i18n";

// "What the checking found", as a carousel: one slide per jurisdiction
// with recorded findings in data/learned.json (Federal, Ontario,
// Alberta). Every number comes from that file, which copies each repo's
// own results/counts.json, except Alberta's external count, which comes
// straight from the Alberta counts file (see lib/data.ts).
// Behaviour: auto-rotates every 8 seconds; pauses on hover and while
// anything inside has keyboard focus; dot navigation under the slides,
// a click jumps and restarts the timer; prefers-reduced-motion turns
// auto-rotation off entirely. All slides render stacked in one grid
// cell, so the section is exactly as tall as its tallest slide at any
// width and changing slides cannot shift the page.
export default function FoundCarousel() {
  const { lang } = useLanguage();
  const t = dict[lang].home;
  const loc = lang === "fr" ? "fr-CA" : "en-US";
  const fmt = (n: number) => n.toLocaleString(loc);

  const live = useSiteData();
  const jurisdictions = live.jurisdictions;
  const learnedJurisdictions = live.learned;
  const albertaExternalUnresolved = live.albertaExternal;
  const bySlug = new Map(learnedJurisdictions.map(l => [l.slug, l]));
  const fault = (slug: string, key: string) => bySlug.get(slug)?.faults.find(f => f.key === key)?.count ?? 0;
  const corpus = (slug: string) => {
    const l = bySlug.get(slug);
    return { sections: fmt(l?.sections ?? 0), subdivisions: fmt(l?.subdivisions ?? 0), refs: fmt(l?.refsChecked ?? 0), instruments: fmt(l?.instruments ?? 0) };
  };

  const slides = [
    {
      slug: "federal",
      title: t.foundFederal.title,
      scope: fill(t.foundFederal.scope, corpus("federal")),
      repoLine: t.foundFederal.repoLine,
      cards: [
        { n: fault("federal", "dangling"), ...t.foundFederal.cards[0] },
        { n: fault("federal", "duplicates"), ...t.foundFederal.cards[1] },
        { n: fault("federal", "divergences"), ...t.foundFederal.cards[2] },
      ],
    },
    {
      slug: "ontario",
      title: t.foundH2,
      scope: fill(t.foundScope, corpus("ontario")),
      repoLine: t.foundRepoLine,
      cards: [
        { n: fault("ontario", "internalUnmatched"), label: t.foundInternalLabel, note: t.foundInternalNote },
        { n: fault("ontario", "duplicates"), label: t.foundDupLabel, note: t.foundDupNote },
        { n: fault("ontario", "divergences"), label: t.foundDivLabel, note: t.foundDivNote },
      ],
    },
    {
      slug: "alberta",
      title: t.foundAlberta.title,
      scope: fill(t.foundAlberta.scope, corpus("alberta")),
      repoLine: t.foundAlberta.repoLine,
      cards: [
        { n: fault("alberta", "internalUnmatched"), ...t.foundAlberta.cards[0] },
        { n: fault("alberta", "duplicates"), ...t.foundAlberta.cards[1] },
        { n: albertaExternalUnresolved, ...t.foundAlberta.cards[2] },
      ],
    },
  ].filter(s => bySlug.has(s.slug));

  const nameOf = (slug: string) => {
    const j = jurisdictions.find(x => x.slug === slug);
    return j ? jurName(j.slug, j.name, lang) : slug;
  };

  const [index, setIndex] = useState(0);
  // Hover and focus are tracked separately: leaving with the mouse must
  // not restart rotation while a keyboard user still has focus inside.
  const [hovering, setHovering] = useState(false);
  const [focusWithin, setFocusWithin] = useState(false);
  const paused = hovering || focusWithin;
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  // The interval depends on index, so a dot click (or any slide change)
  // restarts the 8 second count from that slide.
  useEffect(() => {
    if (paused || reduced || slides.length < 2) return;
    const id = setInterval(() => setIndex(i => (i + 1) % slides.length), 8000);
    return () => clearInterval(id);
  }, [paused, reduced, index, slides.length]);

  const active = slides[Math.min(index, slides.length - 1)];

  return (
    <section className="block">
      <p className="kicker">{t.foundKicker}</p>
      <div
        className="found-carousel"
        role="region"
        aria-roledescription="carousel"
        aria-label={t.foundKicker}
        onMouseEnter={() => setHovering(true)}
        onMouseLeave={() => setHovering(false)}
        onFocus={() => setFocusWithin(true)}
        onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocusWithin(false); }}
      >
        <div className="found-stack">
          {slides.map((s, i) => {
            const max = Math.max(...s.cards.map(card => card.n), 1);
            const isActive = s.slug === active.slug;
            return (
              <div
                key={s.slug}
                className={`found-slide${isActive ? " active" : ""}`}
                role="group"
                aria-roledescription="slide"
                aria-label={`${i + 1} / ${slides.length}: ${nameOf(s.slug)}`}
                aria-hidden={!isActive}
              >
                <div className="found-head">
                  {(() => { const j = jurisdictions.find(x => x.slug === s.slug); return j ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img className="flag flag-lg" src={flagSrc(j)} alt={flagAlt(j.slug, j.name, lang)} />
                  ) : null; })()}
                  <h2>{s.title}</h2>
                </div>
                <p className="sub">{s.scope}</p>
                <div className="grid c3">
                  {s.cards.map(card => (
                    <div className="card" key={card.label}>
                      <div className="stat-num">{fmt(card.n)}</div>
                      <div className="stat-label">{card.label}</div>
                      <div className="found-bar" aria-hidden="true"><span style={{ width: `${Math.max(2, (card.n / max) * 100)}%` }} /></div>
                      <p className="found-note">{card.note}</p>
                    </div>
                  ))}
                </div>
                <p className="sub" style={{ marginTop: 24 }}>{s.repoLine}</p>
              </div>
            );
          })}
        </div>
        <div className="found-nav">
          <span className="found-active-name" aria-hidden="true">{nameOf(active.slug)}</span>
          <div className="found-dots">
            {slides.map((s, i) => (
              <button
                key={s.slug}
                type="button"
                className={`found-dot${s.slug === active.slug ? " active" : ""}`}
                aria-label={fill(t.foundDotLabel, { name: nameOf(s.slug) })}
                aria-current={s.slug === active.slug || undefined}
                onClick={() => setIndex(i)}
              >
                <span aria-hidden="true" />
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
