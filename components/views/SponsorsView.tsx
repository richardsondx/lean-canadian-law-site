"use client";
import { Fragment } from "react";
import Link from "next/link";
import { useLanguage } from "@/components/LanguageProvider";
import { siteConfig, supporters } from "@/lib/data";
import { dict, fill } from "@/lib/i18n";
const kofi = siteConfig.sponsors.kofiUrl;
export default function SponsorsView() {
  const { lang } = useLanguage();
  const t = dict[lang].sponsors;
  return (<div className="wrap">
    <div className="hero hero-compact"><p className="eyebrow">{t.eyebrow}</p><h1>{t.h1}</h1>
    <p className="lead">{t.lead}</p></div>

    <section className="block">
      <div className="cta-row tight"><a className="btn red" href={kofi}>{t.kofiCta}<span aria-hidden="true">&nbsp;→</span></a></div>
      <p className="sub" style={{ marginTop: 12, marginBottom: 0 }}>{t.kofiSub}</p>
    </section>

    <section className="block">
      <div className="partner-panel">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <div className="partner-brand"><img className="partner-logo" src="/tokenfuel-logo.svg" alt="" width={38} height={38} /><span className="partner-wordmark">TokenFuel</span></div>
        <p className="kicker">{t.computeKicker}</p><h2>{t.computeH2}</h2>
        <p className="sub">{t.computeSub}</p>
        <p className="partner-line">{t.computePartner}</p>
        <div className="cta-row"><a className="btn tf" href={siteConfig.tokenfuel.tokenfuelProjectUrl}>{t.computeCta}</a><Link className="btn secondary" href="/backers">{t.computeBackersLink}</Link></div>
      </div>
    </section>

    {supporters.length > 0 && (<>
      {[{ label: t.groupSponsors, tiers: ["Lead Sponsor", "Sponsor"] }, { label: t.groupSupporters, tiers: ["Supporter"] }, { label: t.groupBackers, tiers: ["Backer"] }].map(g => {
        const members = supporters.filter(x => g.tiers.includes(x.tier));
        if (members.length === 0) return null;
        return (<section className="block" key={g.label}><p className="band-title" style={{marginBottom:14}}>{g.label}</p><div className="supporter-cards">
          {members.map(s => (<div className={s.tier === "Sponsor" || s.tier === "Lead Sponsor" ? "supporter-card supporter-card-sponsor" : "supporter-card"} key={s.name} style={s.background ? { background: s.background, borderColor: s.background } : undefined}><a href={s.link ?? s.website} target="_blank" rel="noreferrer" aria-label={s.name}>{/* eslint-disable-next-line @next/next/no-img-element */}<img src={s.logo} alt={s.name} /></a></div>))}
        </div></section>);
      })}
    </>)}

    <section className="block">
      <h2>{t.logoH2}</h2>
      <p className="sub" style={{ maxWidth: 760, marginBottom: 12 }}>
        {t.tiers.map((tr, i) => (<Fragment key={tr.name}>{i > 0 && " · "}<strong>{tr.name}</strong> {tr.price} {tr.per}</Fragment>))}.
      </p>
      <p style={{ margin: 0 }}><a href="#tiers">{t.logoLink}<span aria-hidden="true">&nbsp;→</span></a></p>
    </section>

    <section className="block" id="tiers">
      <h2>{t.tiersH2}</h2>
      <div className="grid c2" style={{ marginTop: 20 }}>
        {t.tiers.map(tr => (<div className="card tier" key={tr.name}>
          <h3>{tr.name}</h3>
          <p className="tier-meta">{fill(t.tierMeta, { name: tr.name, price: tr.price, per: tr.per })}</p>
          <p style={{marginTop:10,fontWeight:600}}>{tr.rel}</p>
          <ul>{tr.items.map(i => <li key={i}>{i}</li>)}</ul>
          <div className="cta-row"><a className="btn red" href={kofi}>{fill(t.tierCta, { name: tr.name })}</a></div>
        </div>))}
      </div>
    </section>

    <section className="block">
      <p className="kicker">{t.howKicker}</p><h2>{t.howH2}</h2>
      <ol className="steps">
        {t.howSteps.map((s, i) => <li key={i}>{s}</li>)}
      </ol>
      <p className="sub">{t.howSub}</p>
    </section>

    <section className="block"><p className="kicker">{t.notKicker}</p><h2>{t.notH2}</h2>
      <ul className="plain">
        {t.notItems.map((s, i) => <li key={i}>{s}</li>)}
      </ul>
      <div className="cta-row"><Link className="btn secondary" href="/contribute">{t.orWork}</Link></div>
    </section>
  </div>);
}
