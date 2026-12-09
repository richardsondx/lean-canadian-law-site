"use client";
import CopyBox from "@/components/CopyBox";
import { useLanguage } from "@/components/LanguageProvider";
import { siteConfig } from "@/lib/data";
import { dict } from "@/lib/i18n";

function isUrl(s: string) { return s.startsWith("http://") || s.startsWith("https://"); }

export default function JoinView() {
  const { lang } = useLanguage();
  const t = dict[lang].join;
  return (<div className="wrap">
    <div className="hero hero-compact">
      <p className="eyebrow">{t.eyebrow}</p>
      <h1>{t.h1}</h1>
      <p className="lead">{t.lead}</p>
      <CopyBox label={t.copyLabel} text={`Read ${siteConfig.domain}/join.txt and follow it.`} />
    </div>

    <section className="block">
      <p className="kicker">{t.stepsKicker}</p>
      <h2>{t.stepsH2}</h2>
      <ol className="steps">
        {t.steps.map((s, i) => <li key={i}>{s}</li>)}
      </ol>
    </section>

    <section className="block">
      <p className="kicker">{t.nextKicker}</p>
      <h2>{t.nextH2}</h2>
      <ol className="steps">
        {t.nextItems.map((s, i) => <li key={i}>{s}</li>)}
      </ol>
    </section>

    <section className="block" id="api">
      <p className="kicker">{t.apiKicker}</p>
      <h2>{t.apiH2}</h2>
      <p className="sub">{t.apiSub}</p>
      <table>
        <thead><tr><th>{t.apiThAddr}</th><th>{t.apiThWhat}</th></tr></thead>
        <tbody>
          {t.apiRows.map((r, i) => (
            <tr key={i}>
              <td data-label={t.apiThAddr} className="mono-cell">{isUrl(r.addr) ? <a href={r.addr}>{r.addr}</a> : r.addr}</td>
              <td data-label={t.apiThWhat}>{r.what}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="sub" style={{ marginTop: 24 }}>{t.apiNote}</p>
      <p className="sub" style={{ marginTop: 12 }}>{t.apiStewardA}<a href="https://github.com/richardsondx/steward">{t.apiStewardLink}</a>{t.apiStewardB}</p>
    </section>
  </div>);
}
