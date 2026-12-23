"use client";
import { displayDate } from "@/lib/toronto.mjs";
import ProvinceProgress from "../ProvinceProgress";
import ProvinceLayers from "../ProvinceLayers";
import {provinceCodes} from "@/lib/province-work";
import {ProvinceWork,CityLinks} from "../Regions";
import Link from "next/link";
import CopyBox from "@/components/CopyBox";
import { useLanguage } from "@/components/LanguageProvider";
import { jurisdictions as bakedJurisdictions, siteConfig, contributionTypes, flagSrc, profileExists } from "@/lib/data";
import JurPeople from "@/components/JurPeople";
import JurStatusPill from "@/components/JurStatusPill";
import ReleaseClaim from "@/components/ReleaseClaim";
import { useSiteData } from "@/lib/site-data";
import { dict, fill, jurName, jurNote, contributionTypesFr, flagAlt } from "@/lib/i18n";
export default function JurisdictionView({ slug }: { slug: string }) {
  const { lang } = useLanguage();
  const t = dict[lang].jurisdiction;
  const c = dict[lang].common;
  const jurisdictions = useSiteData().jurisdictions;
  const j = jurisdictions.find(x => x.slug === slug) ?? bakedJurisdictions.find(x => x.slug === slug)!;
  const name = jurName(j.slug, j.name, lang);
  const types = lang === "fr" ? contributionTypesFr : contributionTypes;
  const statusText = j.status === "Permission needed" ? (lang === "fr" ? j.reasonFr ?? j.note : j.reasonEn ?? j.note) : j.status === "Not started" ? t.notStarted : j.status === "In progress" ? t.inProgress : t.done;
  const fmtDate = (d: string) => displayDate(d, lang === "fr" ? "fr-CA" : "en-US", { year: "numeric", month: "long", day: "numeric" });
  const b = j.builder ?? null;
  const bDates = b ? (b.started && b.finished && b.started === b.finished
    ? fill(t.builderStartedFinished, { date: fmtDate(b.started) })
    : <>{b.started ? fill(t.builderStarted, { date: fmtDate(b.started) }) : null}{b.started && b.finished ? " " : null}{b.finished ? fill(t.builderFinished, { date: fmtDate(b.finished) }) : null}</>) : null;
  if(provinceCodes[slug])return <div className="wrap">
    <ProvinceWork slug={slug} />
    {["newfoundland-and-labrador", "quebec"].includes(slug) && j.status === "Permission needed" ? (
      <section className="block" aria-label={lang === "fr" ? "Autorisation de publication" : "Publication permission"}>
        <div className="card" style={{borderLeft:"5px solid #b7791f", padding:"24px"}}>
          <p className="kicker">{lang === "fr" ? "État de la publication" : "Publication status"}</p>
          <h2 style={{marginTop:8}}>{lang === "fr" ? "Autorisation en attente" : "Awaiting permission"}</h2>
          <p>{slug === "quebec"
            ? (lang === "fr" ? "Les Publications du Québec ont accusé réception de la demande. Une décision écrite est attendue." : "Publications du Québec acknowledged the request. A written decision is pending.")
            : (lang === "fr" ? "Une demande écrite a été envoyée au greffe de la Chambre d’assemblée. La publication attend une réponse." : "A written request has been sent to the Clerk of the House of Assembly. Publication awaits a response.")}</p>
          <div style={{display:"grid", gap:12, marginTop:20}}>
            {(lang === "fr" ? ["Source officielle examinée", "Demande d’autorisation envoyée", "Indexation et vérification en attente"] : ["Official source reviewed", "Permission request sent", "Indexing and verification pending"]).map((step, i) => (
              <div key={step} style={{display:"flex", alignItems:"center", gap:12}}>
                <span aria-hidden="true" style={{width:26, height:26, borderRadius:"50%", display:"grid", placeItems:"center", background:i < 2 ? "#166534" : "#e5e7eb", color:i < 2 ? "white" : "#374151"}}>{i < 2 ? "✓" : "3"}</span>
                <span>{step}</span>
              </div>
            ))}
          </div>
          <p className="sub" style={{marginTop:20}}>{slug === "quebec"
            ? <><a href="https://www.publicationsduquebec.gouv.qc.ca/droits-auteur/">{lang === "fr" ? "Droits d’auteur des Publications du Québec" : "Publications du Québec copyright guidance"}</a>{" · "}<a href="https://www.quebec.ca/en/copyright">{lang === "fr" ? "Politique du gouvernement" : "Government copyright guidance"}</a></>
            : <><a href="https://www.assembly.nl.ca/CopyrightPrivacyStatement.aspx">{lang === "fr" ? "Énoncé officiel du droit d’auteur" : "Official copyright statement"}</a>{" · "}<a href="https://github.com/richardsondx/lean-canadian-law/issues/247">{lang === "fr" ? "Dossier de suivi" : "Tracking issue"}</a></>}</p>
        </div>
      </section>
    ) : null}
    <CityLinks slug={slug}/><ProvinceProgress slug={slug}/><ProvinceLayers slug={slug}/>
    <section className="block"><h2>{lang==="fr"?"Dépôt provincial":"Provincial repository"}</h2>
    <p className="sub">{j.status==="Permission needed"?(lang==="fr"?j.reasonFr:j.reasonEn):jurNote(j.slug,j.note,lang)}</p>
    <JurPeople people={j.people}/><div className="regionNav">{j.repoUrl&&<a href={j.repoUrl}>{j.repoName} ↗</a>}<Link href={"/report/?jur="+slug}>{t.reportProblem}</Link><Link href={"/library/provincial/?jur="+slug}>{lang==="fr"?"Bibliothèque":"Law Library"} →</Link></div></section>
  </div>
  return (<div className="wrap">
    <div className="hero"><p className="eyebrow">{t.eyebrow}</p>
    <div className="jur-hero">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="flag flag-lg" src={flagSrc(j)} alt={flagAlt(j.slug, j.name, lang)} />
      <h1>{name}</h1>
    </div>
    <p className="lead">{j.status === "Permission needed" ? (lang === "fr" ? j.reasonFr ?? j.note : j.reasonEn ?? j.note) : j.status === "Claimed" ? dict[lang].jurisdictions.claimedNote : jurNote(j.slug, j.note, lang)}</p>
    <div className="cta-row">
      <JurStatusPill status={j.status} />
      <JurPeople people={j.people} />
      {j.claimedBy ? <p className="muted" style={{marginTop:10}}>{dict[lang].home.liveHeldBy}<Link href={`/a/${j.claimedBy.login}`}>@{j.claimedBy.login}</Link></p> : null}
      {j.claimedBy && (j.status === "In progress" || j.status === "Claimed") ? <ReleaseClaim text={j.statusFile?.claimIssue
        ? fill(dict[lang].jurisdictions.releasePrompt, { name, url: j.statusFile.claimIssue })
        : fill(dict[lang].jurisdictions.releasePromptNoUrl, { name, page: `https://law.nshipyard.com/jurisdictions/${j.slug}` })} /> : null}
      {j.repoUrl ? <a className="btn secondary" href={j.repoUrl}>{fill(t.onGithub, { repo: j.repoName })}</a> : null}
      {j.repoUrl ? <Link className="btn secondary" href={`/report/?jur=${j.slug}`}>{t.reportProblem}</Link> : null}
    </div>
    {b ? (
      <p className="sub" style={{marginTop:16}}>
        {j.status === "In progress"
          ? <>{t.builderBeingBuiltBy}{bDates ? <> {bDates}</> : null}</>
          : <>{t.builderBuiltBy}{" "}{b.github ? <Link href={`/a/${b.github}`}>@{b.github}</Link> : b.name}{". "}{bDates}</>}
      </p>
    ) : null}
    {j.status === "Done" ? (
      <>
      <p className="finished-line">{t.finishedLine}{" "}
        {j.slug === "federal"
          ? <Link href="/contribute">{t.finishedDeskLink}</Link>
          : <a href={j.repoUrl ?? undefined}>{t.finishedRepoLink}</a>}
      </p>
      {j.counts?.sections ? <p className="sub" style={{marginTop:12}}>{j.counts.sections.toLocaleString(lang === "fr" ? "fr-CA" : "en-US")} {lang === "fr" ? "articles" : "sections"} · {j.counts.subdivisions?.toLocaleString(lang === "fr" ? "fr-CA" : "en-US")} subdivisions{j.pushedAt ? <> · {lang === "fr" ? "Dernière mise à jour du dépôt" : "Repo last updated"} {j.pushedAt}</> : null}</p> : null}
      </>
    ) : j.status === "Permission needed" ? null : (
      <>
        <p className="civic-line">{fill(j.status === "In progress" ? t.civicStarted : t.civicOpen, { name })}</p>
        <CopyBox label={t.copyLabel} text={`Read ${siteConfig.domain}/join.txt and follow it${fill(t.copyTextFor, { name: j.name, repo: j.repoName })}.`} />
      </>
    )}
    <p className="sub" style={{marginTop:20}}><Link href="/report">{fill(t.reportFlaw, { name })}</Link></p></div>
    {j.status === "Permission needed" ? null : (<section className="block"><p className="kicker">{t.openKicker}</p><h2>{fill(t.needsH2, { name })}</h2>
      <p className="sub">{statusText}</p>
      <div className="grid c2">{types.map(x => (<div className="card" key={x.name}><h3>{x.name}</h3><p>{x.detail}</p></div>))}</div>
    </section>)}
    <section className="block"><h2>{t.allH2}</h2>
      <div className="grid c3">{jurisdictions.map(x => (<div className="card jur-card" key={x.slug}><div className="jur-head">{/* eslint-disable-next-line @next/next/no-img-element */}<img className="flag" src={flagSrc(x)} alt={flagAlt(x.slug, x.name, lang)} /><h3><Link className="jur-card-link" href={`/jurisdictions/${x.slug}`}>{jurName(x.slug, x.name, lang)}</Link></h3></div><p>{x.repoName}</p><p style={{marginTop:10}}><JurStatusPill status={x.status} /><JurPeople people={x.people} /></p></div>))}</div>
    </section>
  </div>);
}
