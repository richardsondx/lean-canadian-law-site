"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useLanguage } from "@/components/LanguageProvider";
import { boardEntries, holderUsername } from "@/lib/data";
import { useSiteData, rankedPersons } from "@/lib/site-data";
import { dict, fill, blockTitle } from "@/lib/i18n";

// A contributor page for anyone the live JSON names, built in the
// browser from that JSON: no page is generated per person, so a new
// contributor has a working page the moment their first claim, pull
// request, or block appears in the data, with no deploy. The static
// pages under /a/ cover the recorded board; every other /a/<name>
// address is rewritten to this page by public/_redirects, and this
// page reads the name from the address itself.
export default function DynamicProfileView() {
  const { lang } = useLanguage();
  const fr = lang === "fr";
  const t = dict[lang].profile;
  const live = useSiteData();
  const [username, setUsername] = useState<string | null>(null);
  useEffect(() => {
    const m = window.location.pathname.match(/^\/a\/([^/]+)\/?$/);
    const fromPath = m && m[1] !== "live" ? decodeURIComponent(m[1]) : null;
    setUsername(fromPath ?? new URLSearchParams(window.location.search).get("u"));
  }, []);
  const fmtDate = (d: string) => new Date(d + "T12:00:00").toLocaleDateString(fr ? "fr-CA" : "en-US", { year: "numeric", month: "long", day: "numeric" });
  if (!username) return (<div className="wrap"><section className="block"><p className="sub">{fr ? "Chargement…" : "Loading…"}</p></section></div>);

  const board = boardEntries.find(x => x.github === username) ?? null;
  const person = rankedPersons(live).find(p => p.github === username) ?? null;
  const heldBlocks = live.blocks.filter(b => holderUsername(b.holder) === username);
  const perBlock = Object.entries(live.contributorsByBlock).filter(([, ps]) => ps.some(p => p.github === username));
  const merged = live.submissions.mergedRecent.filter(p => p.author === username);
  const open = live.submissions.open.filter(p => p.author === username);
  const claims = live.submissions.claims.filter(c => c.author === username);
  const events = live.finishedEvents.filter(e => e.github === username);
  const known = !!(board || person || heldBlocks.length || perBlock.length || merged.length || open.length || claims.length || events.length);
  const avatar = person?.avatar ?? `https://github.com/${username}.png?size=192`;
  const blockName = (id: string) => { const b = live.blocks.find(x => x.id === id); return b ? blockTitle(b.id, b.title, lang) : id; };

  return (<div className="wrap">
    <div className="hero hero-compact">
      <p className="eyebrow">{fr ? "Contributeur" : "Contributor"}</p>
      <div className="profile-head">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="avatar-lg" src={avatar} alt={`@${username}`} width={84} height={84} />
        <h1>@{username}</h1>
      </div>
      <p className="lead"><a href={`https://github.com/${username}`} target="_blank" rel="noreferrer">{fill(t.onGithub ?? "@{github} on GitHub", { github: username })}</a>{board ? <> · {t.rankLabel}: #{board.rank}</> : null}</p>
    </div>
    {!known ? (
      <section className="block">
        <p className="sub">{fr ? "Aucun travail n'est encore consigné sous ce nom. La page se remplit dès qu'une réservation, un pull request ou un bloc paraît dans les données du projet." : "No work is recorded under this name yet. This page fills in as soon as a claim, a pull request, or a block appears in the project's data."}</p>
        <p className="sub" style={{ marginTop: 24 }}><Link href="/contributors">{fr ? "Tous les contributeurs" : "All contributors"}</Link></p>
      </section>
    ) : (<>
    <section className="block">
      <div className="profile-stats">
        <div className="card"><div className="stat-num">{person?.checked ?? board?.verifiedBlocks ?? 0}</div><div className="stat-label">{t.statVerified}</div></div>
        <div className="card"><div className="stat-num">{person?.judge ?? board?.judgeRuns ?? 0}</div><div className="stat-label">{t.statJudge}</div></div>
        <div className="card"><div className="stat-num">{person?.rules ?? board?.rulesEncoded ?? 0}</div><div className="stat-label">{t.statRules}</div></div>
      </div>
    </section>
    {board && board.credits.length > 0 && (
      <section className="block">
        <p className="kicker">{t.creditsKicker}</p><h2>{t.creditsH2}</h2>
        <ul className="credit-list">
          {board.credits.map((cr, i) => (<li key={i}>{fr ? cr.fr : cr.en} <Link href={`/b/${cr.blockId}`}>{blockName(cr.blockId)}</Link></li>))}
        </ul>
      </section>
    )}
    {(heldBlocks.length > 0 || perBlock.length > 0) && (
      <section className="block">
        <p className="kicker">{fr ? "Blocs" : "Blocks"}</p><h2>{fr ? "Les blocs liés à ce nom." : "Blocks tied to this name."}</h2>
        <ul className="credit-list">
          {heldBlocks.map(b => (<li key={b.id}><Link href={`/b/${b.id}`}>{blockName(b.id)}</Link>{" "}<span className="muted">({dict[lang].common.blockStatus[b.status] ?? b.status})</span></li>))}
          {perBlock.filter(([id]) => !heldBlocks.some(b => b.id === id)).map(([id, ps]) => (<li key={id}><Link href={`/b/${id}`}>{blockName(id)}</Link>{ps.find(p => p.github === username)?.role ? <span className="muted"> ({ps.find(p => p.github === username)?.role})</span> : null}</li>))}
        </ul>
      </section>
    )}
    {(merged.length > 0 || open.length > 0 || claims.length > 0) && (
      <section className="block">
        <p className="kicker">GitHub</p><h2>{fr ? "Pull requests et réservations." : "Pull requests and claims."}</h2>
        <ul className="credit-list">
          {merged.map(p => (<li key={"m" + p.number}><a href={p.url}>#{p.number} {p.title}</a> <span className="muted">({fr ? "fusionné" : "merged"}{p.mergedAt ? ` ${fmtDate(p.mergedAt)}` : ""})</span></li>))}
          {open.map(p => (<li key={"o" + p.number}><a href={p.url}>#{p.number} {p.title}</a> <span className="muted">({fr ? "ouvert" : "open"})</span></li>))}
          {claims.map(c => (<li key={"c" + c.number}><a href={c.url}>{fr ? "Réservation" : "Claim"} #{c.number}</a> <span className="muted">(<Link href={`/b/${c.block}`}>{blockName(c.block ?? "")}</Link>, {fmtDate(c.createdAt)})</span></li>))}
        </ul>
      </section>
    )}
    {(board && board.activity.length > 0) || events.length > 0 ? (
      <section className="block">
        <p className="kicker">{t.activityKicker}</p><h2>{t.activityH2}</h2>
        <ul className="activity-list">
          {(board?.activity ?? []).map((a, i) => (<li key={"b" + i}>{a.date ? <span className="activity-date">{fmtDate(a.date)}: </span> : null}{fr ? a.fr : a.en} <Link href={`/b/${a.blockId}`}>{blockName(a.blockId)}</Link></li>))}
          {events.filter(e => !(board?.activity ?? []).some(a => a.blockId === e.blockId && a.en === e.en)).map((e, i) => (<li key={"e" + i}>{e.date ? <span className="activity-date">{fmtDate(e.date)}: </span> : null}{fr ? e.fr : e.en} <Link href={`/b/${e.blockId}`}>{blockName(e.blockId)}</Link></li>))}
        </ul>
      </section>
    ) : null}
    <section className="block">
      <p className="sub"><Link href="/contributors">{fr ? "Tous les contributeurs" : "All contributors"}</Link> · <Link href="/leaderboard">{t.backBoard}</Link></p>
    </section>
    </>)}
  </div>);
}
