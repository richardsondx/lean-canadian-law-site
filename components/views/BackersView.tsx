"use client";
import { displayDate } from "@/lib/toronto.mjs";
import { useLanguage } from "@/components/LanguageProvider";
import { backerRows, backerTotals, siteConfig, tokenfuelBackers } from "@/lib/data";
import { dict, fill } from "@/lib/i18n";

// The TokenFuel Backers page: every contribution to the project, listed on
// this site so nobody has to leave for tkfuel.com just to see who gave.
// TokenFuel itself is linked only from the Contribute button, for spending.
// Each contribution is its own row, newest first, with its date beside the
// amount, because two people can share a name.
export default function BackersView() {
  const { lang } = useLanguage();
  const t = dict[lang].backers;
  const loc = lang === "fr" ? "fr-CA" : "en-US";
  const fmtDate = (d: string) => displayDate(d, loc, { year: "numeric", month: "short", day: "numeric" });
  const fmtAmount = (n: number) => {
    const s = n.toLocaleString(loc, { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 });
    return lang === "fr" ? `${s} $` : `$${s}`;
  };
  return (<div className="wrap">
    <div className="hero hero-compact"><p className="eyebrow">{t.eyebrow}</p><h1>{t.h1}</h1>
    <p className="lead">{t.lead}</p></div>
    <section className="block">
      <div className="grid c3">
        <div className="card"><div className="stat-num">{fmtAmount(backerTotals.total)}</div><div className="stat-label">{t.totalLabel}</div></div>
        <div className="card"><div className="stat-num">{backerTotals.backers}</div><div className="stat-label">{t.backersLabel}</div></div>
        <div className="card"><div className="stat-num">{backerTotals.contributions}</div><div className="stat-label">{t.contributionsLabel}</div></div>
      </div>
    </section>
    <section className="block">
      {backerRows.length ? (
        <table>
          <thead><tr><th>{t.thName}</th><th>{t.thAmount}</th><th>{t.thDate}</th></tr></thead>
          <tbody>
            {backerRows.map((c, i) => (
              <tr key={`${c.name}-${c.date}-${c.amount}-${i}`}>
                <td data-label={t.thName}>{c.name}</td>
                <td data-label={t.thAmount}>{fmtAmount(c.amount)}</td>
                <td data-label={t.thDate}>{fmtDate(c.date)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <div className="card"><h3>{t.emptyTitle}</h3><p className="sub" style={{ marginTop: 8 }}>{t.emptyText}</p></div>
      )}
      <div className="cta-row"><a className="btn red" href={siteConfig.tokenfuel.tokenfuelProjectUrl}>{t.cta}</a></div>
      <p className="sub" style={{ marginTop: 24 }}>{fill(t.snapshotNote, { date: fmtDate(tokenfuelBackers.generatedAt) })}</p>
    </section>
  </div>);
}
