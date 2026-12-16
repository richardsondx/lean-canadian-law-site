"use client";
import { displayDate, timeZone } from "@/lib/toronto.mjs";
import { useLanguage } from "@/components/LanguageProvider";
import { useSiteData } from "@/lib/site-data";

const kindLabel: Record<string, { en: string; fr: string }> = {
  "rules-block": { en: "Rules block", fr: "Bloc de règles" },
  "verification": { en: "Verification run", fr: "Vérification" },
  "fix-awaiting-determination": { en: "Fix, awaiting determination", fr: "Correctif, en attente" },
  "other": { en: "Pull request", fr: "Demande" },
};

function AuthorChip({ avatar, name }: { avatar?: string | null; name: string }) {
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 5, verticalAlign: "middle" }}>
      {avatar ? <>{/* eslint-disable-next-line @next/next/no-img-element */}<img src={avatar} alt="" width={20} height={20} style={{ borderRadius: "50%" }} /></> : null}
      <span>@{name}</span>
    </span>
  );
}
export default function SubmissionsView() {
  const { lang } = useLanguage();
  const fr = lang === "fr";
  const submissions = useSiteData().submissions;
  const c = submissions.counts;
  const fmt = (d: string) => displayDate(d, fr ? "fr-CA" : "en-US", { year: "numeric", month: "long", day: "numeric" });
  return (<div className="wrap">
    <div className="hero hero-compact">
      <p className="eyebrow">{fr ? "Soumissions" : "Submissions"}</p>
      <h1>{fr ? "Chaque soumission, et où elle en est" : "Every submission, and where it stands"}</h1>
      <p className="lead">{fr
        ? "Cette page lit des données en direct de GitHub au chargement. Rien ici n'est écrit à la main."
        : "This page reads live data from GitHub when the page loads. Nothing here is written by hand."}</p>
    </div>
    <section className="block">
      <div className="card" style={{ marginBottom: 18 }}>
        <p style={{ margin: 0 }}>
          <strong>{c.open}</strong> {fr ? "demandes ouvertes" : "open pull requests"} ·{" "}
          <strong>{c.unreviewed}</strong> {fr ? "sans avis Steward" : "with no Steward review yet"} ·{" "}
          <strong>{c.reviewed}</strong> {fr ? "avec avis Steward" : "Steward reviewed"} ·{" "}
          <strong>{c.openClaims}</strong> {fr ? "revendications ouvertes" : "open claims"}
        </p>
        <p className="sub" style={{ marginBottom: 0 }}>{fr ? "Dernière mise à jour" : "Last updated"}: {new Date(submissions.generatedAt).toLocaleString(fr ? "fr-CA" : "en-US", { timeZone, timeZoneName: "short" })}</p>
      </div>
      <div className="finding-list">
        {submissions.open.map(p => (
          <article className="card" key={p.number}>
            <div className="finding-head">
              <h3><a href={p.url}>#{p.number} {p.title}</a></h3>
              <span className={`status ${p.stewardReviewed && !p.authorReplied ? "done" : "progress"}`}>
                {p.authorReplied ? (fr ? "Réponse à examiner" : "Author replied · recheck") : p.stewardReviewed ? (fr ? "Steward a regardé" : "Steward reviewed") : (fr ? "Pas encore regardé" : "Not yet reviewed")}
              </span>
            </div>
            <p className="finding-meta">
              {kindLabel[p.kind]?.[fr ? "fr" : "en"] || p.kind}
              {p.block ? <> · {fr ? "Bloc" : "Block"}: {p.block}</> : null}
              {p.claimIssue ? <> · {fr ? "Revendication" : "Claim"}: <a href={`https://github.com/${submissions.repo}/issues/${p.claimIssue}`}>#{p.claimIssue}</a></> : null}
              {" "}· {fr ? "Ouvert le" : "Opened"} {fmt(p.createdAt)} · <AuthorChip avatar={p.avatar} name={p.author} />
              {p.draft ? <> · {fr ? "Brouillon" : "Draft"}</> : null}
              {p.awaitingDetermination ? <> · {fr ? "En attente de détermination" : "Awaiting determination"}</> : null}
              {p.checks ? <> · {fr ? "Vérifications" : "Checks"}: {p.checks === "green" ? (fr ? "vertes" : "green") : p.checks === "running" ? (fr ? "en cours" : "running") : p.checks === "failed" ? (fr ? "en échec" : "failed") : (fr ? "aucune" : "none")}</> : null}
            </p>
            {p.stewardReviewed && p.stewardUrl ? (
              <p className="finding-meta"><a href={p.stewardUrl}>{fr ? "Lire l'avis Steward" : "Read the Steward review"} ({p.stewardReviewedAt ? fmt(p.stewardReviewedAt) : ""})</a></p>
            ) : null}
          </article>
        ))}
      </div>
      <h2 style={{ marginTop: 28 }}>{fr ? "Revendications ouvertes" : "Open claims"}</h2>
      <div className="finding-list">
        {submissions.claims.map(cl => (
          <article className="card" key={cl.number}>
            <div className="finding-head"><h3><a href={cl.url}>#{cl.number} {cl.block}</a></h3></div>
            {cl.pr && <a href={`https://github.com/${submissions.repo}/pull/${cl.pr}`}>PR #{cl.pr}</a>}
            {cl.branch && <a href={`https://github.com/${submissions.repo}/tree/${cl.branch}`}>{fr ? "Branche sans demande ouverte" : "Branch without an open PR"} · {cl.branch}</a>}
            {cl.landedChildren?.length ? <p>{fr ? "Vérifier la réservation après la fusion" : "Check parent claim after merge"} · {cl.landedChildren.join(", ")}</p> : null}
            <p className="finding-meta">{fr ? "Revendiqué le" : "Claimed"} {fmt(cl.createdAt)} · <AuthorChip avatar={cl.avatar} name={cl.author} /></p>
          </article>
        ))}
      </div>
      {submissions.mergedRecent.length ? (<>
        <h2 style={{ marginTop: 28 }}>{fr ? "Fusionnées récemment" : "Recently merged"}</h2>
        <div className="finding-list">
          {submissions.mergedRecent.map(p => (
            <article className="card" key={p.number}>
              <div className="finding-head"><h3><a href={p.url}>#{p.number} {p.title}</a></h3>
              <span className="status done">{fr ? "Fusionnée" : "Merged"}</span></div>
              <p className="finding-meta"><AuthorChip avatar={p.avatar} name={p.author} />{p.mergedAt ? <> · {fmt(p.mergedAt)}</> : null}</p>
            </article>
          ))}
        </div>
      </>) : null}
    </section>
  </div>);
}
