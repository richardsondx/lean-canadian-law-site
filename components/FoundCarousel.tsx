"use client";
import { useEffect, useState } from "react";
import { useLanguage } from "@/components/LanguageProvider";
import { flagSrc } from "@/lib/data";
import { useSiteData } from "@/lib/site-data";
import { dict, fill, jurName, flagAlt } from "@/lib/i18n";

// "What the checking found", as a carousel: one slide per Done
// jurisdiction with recorded findings in data/learned.json. Every
// number comes from that file, which copies each repo's own
// results/counts.json, except Alberta's external count, which comes
// straight from the Alberta counts file (see lib/data.ts). The live
// site data refreshes the same fields from the same files.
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
  // Per-language and other extra fields the generator carries on some
  // learned entries (Northwest Territories splits, Nunavut's parsed
  // count). Not part of the shared type, so read them loosely.
  const extra = (slug: string, key: string) => {
    const l = bySlug.get(slug) as unknown as Record<string, unknown> | undefined;
    const v = l?.[key];
    return typeof v === "number" ? v : 0;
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
    {
      slug: "british-columbia",
      title: t.foundBC.title,
      scope: fill(t.foundBC.scope, corpus("british-columbia")),
      repoLine: t.foundBC.repoLine,
      cards: [
        { n: fault("british-columbia", "internalUnmatched"), ...t.foundBC.cards[0] },
        { n: fault("british-columbia", "duplicates"), ...t.foundBC.cards[1] },
        { n: fault("british-columbia", "defUnmatched"), ...t.foundBC.cards[2] },
      ],
    },
    {
      slug: "manitoba",
      title: t.foundManitoba.title,
      scope: fill(t.foundManitoba.scope, corpus("manitoba")),
      repoLine: t.foundManitoba.repoLine,
      cards: [
        { n: fault("manitoba", "internalUnmatched"), ...t.foundManitoba.cards[0] },
        { n: fault("manitoba", "duplicates"), ...t.foundManitoba.cards[1] },
        { n: fault("manitoba", "divergences"), ...t.foundManitoba.cards[2] },
      ],
    },
    {
      slug: "saskatchewan",
      title: t.foundSaskatchewan.title,
      scope: fill(t.foundSaskatchewan.scope, corpus("saskatchewan")),
      repoLine: t.foundSaskatchewan.repoLine,
      cards: [
        { n: fault("saskatchewan", "internalUnmatched"), ...t.foundSaskatchewan.cards[0] },
        { n: fault("saskatchewan", "duplicates"), ...t.foundSaskatchewan.cards[1] },
        { n: fault("saskatchewan", "external"), label: t.foundSaskatchewan.cards[2].label, note: fill(t.foundSaskatchewan.cards[2].note, { cited: fmt(fault("saskatchewan", "externalCited")), notInIndex: fmt(fault("saskatchewan", "externalNotInIndex")) }) },
      ],
    },
    {
      slug: "new-brunswick",
      title: t.foundNewBrunswick.title,
      scope: fill(t.foundNewBrunswick.scope, corpus("new-brunswick")),
      repoLine: t.foundNewBrunswick.repoLine,
      cards: [
        { n: fault("new-brunswick", "internalUnmatched"), ...t.foundNewBrunswick.cards[0] },
        { n: fault("new-brunswick", "duplicates"), ...t.foundNewBrunswick.cards[1] },
        { n: fault("new-brunswick", "divergences"), label: t.foundNewBrunswick.cards[2].label, note: fill(t.foundNewBrunswick.cards[2].note, { sectionsPerLang: fmt(extra("new-brunswick", "sectionsEn")) }) },
      ],
    },
    {
      slug: "northwest-territories",
      title: t.foundNorthwest.title,
      scope: fill(t.foundNorthwest.scope, { ...corpus("northwest-territories"), sectionsEn: fmt(extra("northwest-territories", "sectionsEn")), sectionsFr: fmt(extra("northwest-territories", "sectionsFr")) }),
      repoLine: t.foundNorthwest.repoLine,
      cards: [
        { n: fault("northwest-territories", "internalUnmatched"), label: t.foundNorthwest.cards[0].label, note: fill(t.foundNorthwest.cards[0].note, { danglingEn: fmt(extra("northwest-territories", "danglingEn")), danglingFr: fmt(extra("northwest-territories", "danglingFr")) }) },
        { n: fault("northwest-territories", "duplicates"), ...t.foundNorthwest.cards[1] },
        { n: fault("northwest-territories", "structural"), label: t.foundNorthwest.cards[2].label, note: fill(t.foundNorthwest.cards[2].note, { named: fmt(fault("northwest-territories", "namedChapters")) }) },
      ],
    },
    {
      slug: "nunavut",
      title: t.foundNunavut.title,
      scope: fill(t.foundNunavut.scope, { ...corpus("nunavut"), parsed: fmt(extra("nunavut", "instrumentsParsed")) }),
      repoLine: t.foundNunavut.repoLine,
      cards: [
        { n: fault("nunavut", "internalUnmatched"), ...t.foundNunavut.cards[0] },
        { n: fault("nunavut", "duplicates"), ...t.foundNunavut.cards[1] },
        { n: fault("nunavut", "divergences"), ...t.foundNunavut.cards[2] },
      ],
    },
  ].filter(s => s.slug !== "federal" && bySlug.has(s.slug));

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
        <select aria-label={t.foundKicker} value={index} onChange={e=>setIndex(Number(e.target.value))}>{slides.map((s,i)=><option value={i} key={s.slug}>{nameOf(s.slug)}</option>)}</select>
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
