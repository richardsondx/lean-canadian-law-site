"use client";
import { displayDate } from "@/lib/toronto.mjs";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useLanguage } from "@/components/LanguageProvider";
import { boardEntries, holderUsername } from "@/lib/data";
import { useSiteData, rankedPersons, displayStatus } from "@/lib/site-data";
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
  const fmtDate = (d: string) => displayDate(d, fr ? "fr-CA" : "en-US", { year: "numeric", month: "long", day: "numeric" });
  if (!username) return (<div className="wrap"><section className="block"><p className="sub">{fr ? "Chargement…" : "Loading…"}</p></section></div>);

  const board = boardEntries.find(x => x.github === username) ?? null;
  const ranked = rankedPersons(live);
  const person = ranked.find(p => p.github === username) ?? null;
  const heldBlocks = live.blocks.filter(b => holderUsername(b.holder) === username);
  const perBlock = Object.entries(live.contributorsByBlock).filter(([, ps]) => ps.some(p => p.github === username));
  const merged = live.contributors?.find(c => c.login === username)?.landed.mergedPrs ?? [];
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
      <p className="lead"><a href={`https://github.com/${username}`} target="_blank" rel="noreferrer">{fill(t.onGithub ?? "@{github} on GitHub", { github: username })}</a>{person?.landed ? <> · {t.rankLabel}: #{ranked.indexOf(person) + 1}</> : null}</p>
    </div>
    {!known ? (
      <section className="block">
        <p className="sub">{fr ? "Aucun travail n'est encore consigné sous ce nom. La page se remplit dès qu'une réservation, un pull request ou un bloc paraît dans les données du projet." : "No work is recorded under this name yet. This page fills in as soon as a claim, a pull request, or a block appears in the project's data."}</p>
        <p className="sub" style={{ marginTop: 24 }}><Link href="/contributors">{fr ? "Tous les contributeurs" : "All contributors"}</Link></p>
      </section>
    ) : (<>
    <section className="block">
      <div className="profile-stats">
        <div className="card"><div className="stat-num">{person?.written ?? 0}</div><div className="stat-label">{dict[lang].contributors.colBlocks}</div></div>
        <div className="card"><div className="stat-num">{(person?.checked ?? 0) + (person?.judge ?? 0)}</div><div className="stat-label">{dict[lang].contributors.colChecks}</div></div>
        <div className="card"><div className="stat-num">{person?.rules ?? 0}</div><div className="stat-label">{t.statRules}</div></div>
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
        <div className="finding-list">
          {heldBlocks.map(b => (
            <article className="card" key={b.id}>
              <h3><Link href={`/b/${b.id}`}>{blockName(b.id)}</Link></h3>
              <p className="finding-meta" style={{ margin: 0 }}>{dict[lang].common.blockStatus[displayStatus(b, live.claimsByBlock)] ?? displayStatus(b, live.claimsByBlock)}</p>
            </article>
          ))}
          {perBlock.filter(([id]) => !heldBlocks.some(b => b.id === id)).map(([id, ps]) => (
            <article className="card" key={id}>
              <h3><Link href={`/b/${id}`}>{blockName(id)}</Link></h3>
              {ps.find(p => p.github === username)?.role ? <p className="finding-meta" style={{ margin: 0 }}>{ps.find(p => p.github === username)?.role}</p> : null}
            </article>
          ))}
        </div>
      </section>
    )}
    {(merged.length > 0 || open.length > 0 || claims.length > 0) && (
      <section className="block">
        <p className="kicker">GitHub</p><h2>{fr ? "Pull requests et réservations." : "Pull requests and claims."}</h2>
        <div className="finding-list">
          {merged.map(p => (
            <article className="card" key={"m" + p.number}>
              <h3><a href={p.url}>#{p.number} {p.title}</a></h3>
              <p className="finding-meta" style={{ margin: 0 }}>{fr ? "Fusionné" : "Merged"}{p.mergedAt ? ` · ${fmtDate(p.mergedAt)}` : ""}</p>
            </article>
          ))}
          {open.map(p => (
            <article className="card" key={"o" + p.number}>
              <h3><a href={p.url}>#{p.number} {p.title}</a></h3>
              <p className="finding-meta" style={{ margin: 0 }}>{fr ? "Ouvert" : "Open"}{p.createdAt ? ` · ${fmtDate(p.createdAt)}` : ""}</p>
            </article>
          ))}
          {claims.map(c => (
            <article className="card" key={"c" + c.number}>
              <h3><Link href={`/b/${c.block}`}>{blockName(c.block ?? "")}</Link></h3>
              <p className="finding-meta" style={{ margin: 0 }}><a href={c.url}>{fr ? "Réservation" : "Claim"} #{c.number}</a> · {fmtDate(c.createdAt)}</p>
            </article>
          ))}
        </div>
      </section>
    )}
    {(board && board.activity.length > 0) || events.length > 0 ? (
      <section className="block">
        <p className="kicker">{t.activityKicker}</p><h2>{t.activityH2}</h2>
        <div className="finding-list">
          {(board?.activity ?? []).map((a, i) => (
            <article className="card" key={"b" + i}>
              {a.date ? <p className="finding-meta" style={{ margin: "0 0 4px" }}>{fmtDate(a.date)}</p> : null}
              <p style={{ margin: 0 }}>{fr ? a.fr : a.en} <Link href={`/b/${a.blockId}`}>{blockName(a.blockId)}</Link></p>
            </article>
          ))}
          {events.filter(e => !(board?.activity ?? []).some(a => a.blockId === e.blockId && a.en === e.en)).map((e, i) => (
            <article className="card" key={"e" + i}>
              {e.date ? <p className="finding-meta" style={{ margin: "0 0 4px" }}>{fmtDate(e.date)}</p> : null}
              <p style={{ margin: 0 }}>{fr ? e.fr : e.en} <Link href={`/b/${e.blockId}`}>{blockName(e.blockId)}</Link></p>
            </article>
          ))}
        </div>
      </section>
    ) : null}
    <section className="block">
      <p className="sub"><Link href="/contributors">{fr ? "Tous les contributeurs" : "All contributors"}</Link> · <Link href="/leaderboard">{t.backBoard}</Link></p>
    </section>
    </>)}
  </div>);
}
