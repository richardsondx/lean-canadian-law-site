"use client";
import Link from "next/link";
import CopyBox from "@/components/CopyBox";
import { useLanguage } from "@/components/LanguageProvider";
import { siteConfig } from "@/lib/data";
import { useSiteData } from "@/lib/site-data";
import { dict } from "@/lib/i18n";

// The /report page: how raw feedback becomes findings, and findings
// become contributions. The reporter's agent splits the feedback,
// checks each claim on the reporter's compute, files only what holds
// with its validation pack attached, and prepares the fix. A confirmed
// finding then turns into a fix claim on the Contribute page by itself. Findings
// live as GitHub issues in the repo they describe; no form, no database.
export default function ReportView() {
  const { lang } = useLanguage();
  const t = dict[lang].report;
  // The corrections table is derived from the findings record, read
  // live from the site-data JSON like everything else on the site (the
  // baked data/findings.json is only the fallback before it arrives):
  // a finding at status "fixed" with its fix fields filled in produces
  // one row. No second corrections file exists.
  const findings = useSiteData().findings;
  const corrections = findings
    .filter(f => f.status === "fixed" && f.fixedBy && f.fixDate)
    .sort((a, b) => (b.fixDate! < a.fixDate! ? -1 : 1));
  const fmtDate = (d: string) => new Date(d + "T12:00:00").toLocaleDateString(lang === "fr" ? "fr-CA" : "en-US", { year: "numeric", month: "long", day: "numeric" });
  return (<div className="wrap">
    <div className="report-top">
      <div className="report-intro">
        <p className="eyebrow">{t.eyebrow}</p>
        <h1>{t.h1}</h1>
        <p className="civic-line">{t.civicLine}</p>
        <p className="lead">{t.lead}</p>
      </div>
      <div className="report-boxes">
        <CopyBox label={t.copyLabelWith} text={`Read ${siteConfig.domain}/report.txt and follow it with the feedback below it: check each claim yourself, file only the claims that hold as findings, and prepare the fix for each one.`} />
        <CopyBox compact label={t.copyLabelPlain} text={`Read ${siteConfig.domain}/report.txt and follow it.`} />
      </div>
    </div>
    <section className="block"><p className="kicker">{t.splitKicker}</p><h2>{t.splitH2}</h2>
      <ol className="steps">
        {t.splitSteps.map((s, i) => <li key={i}>{s}</li>)}
      </ol>
      <p className="sub" style={{ marginBottom: 0 }}>{t.storageLine}</p>
    </section>
    <section className="block"><p className="kicker">{t.gatesKicker}</p><h2>{t.gatesH2}</h2>
      <p className="sub">{t.gatesIntro}</p>
      <div className="grid c2">{t.gates.map(g => (<div className="card" key={g.lead}><h3>{g.lead}</h3><p>{g.text}</p></div>))}</div>
    </section>
    <section className="block" id="corrections"><p className="kicker">{t.correctionsKicker}</p><h2>{t.correctionsH2}</h2>
      <p className="sub">{t.correctionsIntro}</p>
      {corrections.length ? (
        <table><thead><tr><th>{t.corrThDate}</th><th>{t.corrThWhat}</th><th>{t.corrThWhere}</th><th>{t.corrThBy}</th><th>{t.corrThFix}</th></tr></thead>
        <tbody>{corrections.map(f => (
          <tr key={f.id}>
            <td data-label={t.corrThDate}>{fmtDate(f.fixDate!)}</td>
            <td data-label={t.corrThWhat}>{lang === "fr" ? f.claim.fr : f.claim.en}</td>
            <td data-label={t.corrThWhere}><a href={f.repoUrl}>{f.repo}</a> · {f.jurisdiction}</td>
            <td data-label={t.corrThBy}>
              <span className="contributor-cell">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img className="avatar" src={`https://github.com/${f.fixedBy}.png?size=64`} alt={`@${f.fixedBy}`} width={34} height={34} loading="lazy" />
                <Link href={`/a/${f.fixedBy}`}>@{f.fixedBy}</Link>
              </span>
            </td>
            <td data-label={t.corrThFix}>{f.fixUrl ? <a href={f.fixUrl}>{t.corrFixLink}</a> : t.corrFixLink}</td>
          </tr>
        ))}</tbody></table>
      ) : (
        <div className="card"><p style={{ margin: 0 }}>{t.correctionsEmpty}</p></div>
      )}
    </section>
    <section className="block"><p className="kicker">{t.formatKicker}</p><h2>{t.formatH2}</h2>
      <p className="sub">{t.formatIntro}</p>
      <table><thead><tr><th>{t.formatThField}</th><th>{t.formatThWhat}</th></tr></thead>
      <tbody>{t.formatFields.map(f => (<tr key={f.name}><td data-label={t.formatThField}><strong>{f.name}</strong></td><td data-label={t.formatThWhat}>{f.text}</td></tr>))}</tbody></table>
    </section>
    <section className="block"><p className="kicker">{t.barsKicker}</p><h2>{t.barsH2}</h2>
      <p className="sub">{t.barsIntro}</p>
      <ol className="steps">
        {t.bars.map((s, i) => <li key={i}>{s}</li>)}
      </ol>
    </section>
    <section className="block"><p className="kicker">{t.humanKicker}</p><h2>{t.humanH2}</h2>
      <p className="sub" style={{ marginBottom: 0 }}>{t.humanText}</p>
      <p className="sub" style={{ marginTop: 12 }}><a href="https://github.com/richardsondx/lean-canadian-law/issues/new?template=finding.md">{t.templateLink}</a></p>
      <div className="cta-row"><Link className="btn secondary" href="/findings">{t.boardLink}</Link></div>
    </section>
  </div>);
}
