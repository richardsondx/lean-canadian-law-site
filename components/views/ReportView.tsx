"use client";
import Link from "next/link";
import CopyBox from "@/components/CopyBox";
import { useLanguage } from "@/components/LanguageProvider";
import { siteConfig } from "@/lib/data";
import { dict } from "@/lib/i18n";

// The /report page: how raw feedback becomes findings, and findings
// become contributions. The reporter's agent splits the feedback,
// checks each claim on the reporter's compute, files only what holds
// with its validation pack attached, and prepares the fix. A confirmed
// finding then turns into a fix claim on the desk by itself. Findings
// live as GitHub issues in the repo they describe; no form, no database.
export default function ReportView() {
  const { lang } = useLanguage();
  const t = dict[lang].report;
  return (<div className="wrap">
    <div className="hero hero-compact"><p className="eyebrow">{t.eyebrow}</p><h1>{t.h1}</h1>
    <p className="lead">{t.lead}</p>
    <CopyBox label={t.copyLabelWith} text={`Read ${siteConfig.domain}/report.txt and follow it with the feedback below it: check each claim yourself, file only the claims that hold as findings, and prepare the fix for each one.`} />
    <CopyBox compact label={t.copyLabelPlain} text={`Read ${siteConfig.domain}/report.txt and follow it.`} /></div>
    <section className="block"><p className="kicker">{t.splitKicker}</p><h2>{t.splitH2}</h2>
      <ol className="steps">
        {t.splitSteps.map((s, i) => <li key={i}>{s}</li>)}
      </ol>
      <p className="sub" style={{ marginBottom: 0 }}>{t.storageLine}</p>
    </section>
    <section className="block"><p className="kicker">{t.gatesKicker}</p><h2>{t.gatesH2}</h2>
      <div className="grid c2">{t.gates.map(g => (<div className="card" key={g.lead}><h3>{g.lead}</h3><p>{g.text}</p></div>))}</div>
    </section>
    <section className="block"><p className="kicker">{t.formatKicker}</p><h2>{t.formatH2}</h2>
      <table><thead><tr><th>{t.formatThField}</th><th>{t.formatThWhat}</th></tr></thead>
      <tbody>{t.formatFields.map(f => (<tr key={f.name}><td data-label={t.formatThField}><strong>{f.name}</strong></td><td data-label={t.formatThWhat}>{f.text}</td></tr>))}</tbody></table>
    </section>
    <section className="block"><p className="kicker">{t.barsKicker}</p><h2>{t.barsH2}</h2>
      <ol className="steps">
        {t.bars.map((s, i) => <li key={i}>{s}</li>)}
      </ol>
    </section>
    <section className="block"><p className="kicker">{t.humanKicker}</p><h2>{t.humanH2}</h2>
      <p className="sub" style={{ marginBottom: 0 }}>{t.humanText}</p>
      <div className="cta-row"><Link className="btn secondary" href="/findings">{t.boardLink}</Link></div>
    </section>
  </div>);
}
