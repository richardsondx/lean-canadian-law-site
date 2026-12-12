"use client";
import { useLanguage } from "@/components/LanguageProvider";
import { faqEntries } from "@/lib/data";
import { dict } from "@/lib/i18n";

// The FAQ: plain answers to the questions the site itself raises,
// including what the three stages of a rules block mean. Entries
// live in data/faq.json, English and French, in page order.
export default function FaqView() {
  const { lang } = useLanguage();
  const t = dict[lang].faq;
  return (<div className="wrap">
    <div className="hero hero-compact"><p className="eyebrow">{t.eyebrow}</p><h1>{t.h1}</h1>
    <p className="lead">{t.lead}</p></div>
    <section className="block">
      {faqEntries.map((e, i) => (
        <article className="faq-entry" key={i}>
          <h2>{lang === "fr" ? e.q.fr : e.q.en}</h2>
          <p>{lang === "fr" ? e.a.fr : e.a.en}</p>
        </article>
      ))}
    </section>
  </div>);
}
