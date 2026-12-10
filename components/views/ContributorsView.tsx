"use client";
import Link from "next/link";
import { useLanguage } from "@/components/LanguageProvider";
import { dict } from "@/lib/i18n";
import { useSiteData, type Contributor } from "@/lib/site-data";
import { boardEntries } from "@/lib/data";

// The Contributors page. The ranking is one section; below it, every
// contributor gets a card with landed work and work in flight. All of
// it comes from the live site-data JSON (merged PRs, open PRs, claim
// issues), with the recorded board merged in for work that predates
// the PR record. Baked derivations are the fallback when the JSON
// cannot be fetched.
export default function ContributorsView() {
  const { lang } = useLanguage();
  const fr = lang === "fr";
  const t = dict[lang].contributors;
  const live = useSiteData();

  const boardByGithub = new Map(boardEntries.map(e => [e.github, e]));

  let people: Contributor[];
  if (live.contributors) {
    people = live.contributors.map(c => ({ ...c }));
  } else {
    // Fallback from the baked and derived data already on the site.
    const map = new Map<string, Contributor>();
    const get = (login: string, avatar: string) => {
      if (!map.has(login)) map.set(login, { login, avatar, landed: { mergedPrs: [], blocksWritten: [], checksRun: [], rulesWritten: 0 }, waiting: { claims: [], openPrs: [] } });
      return map.get(login)!;
    };
    for (const p of live.submissions.mergedRecent) { const c = get(p.author, p.avatar); c.landed.mergedPrs.push({ number: p.number, title: p.title, block: p.block, kind: p.kind, mergedAt: p.mergedAt ?? undefined, url: p.url }); if (p.kind === "rules" && p.block) c.landed.blocksWritten.push(p.block); if (p.kind === "verification" && p.block) c.landed.checksRun.push(p.block); }
    for (const cl of live.submissions.claims) { const c = get(cl.author, cl.avatar ?? `https://github.com/${cl.author}.png`); c.waiting.claims.push(cl); }
    for (const p of live.submissions.open) { const c = get(p.author, p.avatar); c.waiting.openPrs.push({ number: p.number, title: p.title, block: p.block, kind: p.kind, draft: p.draft, stewardReviewed: p.stewardReviewed, checks: p.checks, url: p.url }); }
    people = [...map.values()];
  }
  // The maintainer's recorded work predates the PR record; add him from
  // the board when the JSON does not carry him.
  for (const e of boardEntries) {
    if (!people.some(c => c.login === e.github)) {
      people.push({ login: e.github, avatar: `https://github.com/${e.github}.png`, landed: { mergedPrs: [], blocksWritten: [], checksRun: [], rulesWritten: e.rulesEncoded }, waiting: { claims: [], openPrs: [] } });
    }
  }

  const landedScore = (c: Contributor) => {
    const b = boardByGithub.get(c.login);
    return { checks: c.landed.checksRun.length + (b?.verifiedBlocks ?? 0) + (b?.judgeRuns ?? 0), written: c.landed.blocksWritten.length, rules: Math.max(c.landed.rulesWritten, b?.rulesEncoded ?? 0) };
  };
  const hasLanded = (c: Contributor) => { const s = landedScore(c); return c.landed.mergedPrs.length > 0 || s.checks > 0 || s.rules > 0; };
  const ranked = people.filter(hasLanded).sort((a, b) => { const x = landedScore(a), y = landedScore(b); return y.checks - x.checks || y.written - x.written || y.rules - x.rules || a.login.localeCompare(b.login); });
  const waitingOnly = people.filter(c => !hasLanded(c));

  const prState = (p: Contributor["waiting"]["openPrs"][number]) => {
    const parts: string[] = [];
    if (p.draft) parts.push(t.prStateDraft);
    if (p.checks) parts.push(`${t.prStateChecks}: ${p.checks === "green" ? (fr ? "vertes" : "green") : p.checks}`);
    parts.push(p.stewardReviewed ? t.prStateReviewed : t.prStateWaiting);
    return parts.join(" · ");
  };

  const card = (c: Contributor) => {
    const s = landedScore(c);
    const b = boardByGithub.get(c.login);
    return (
      <article className="card" key={c.login}>
        <div className="finding-head">
          <h3>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={c.avatar} alt="" width={28} height={28} style={{ borderRadius: "50%" }} />
              <a href={`https://github.com/${c.login}`}>@{c.login}</a>
            </span>
          </h3>
          <Link href={`/a/${c.login}`}>{fr ? "Profil" : "Profile"}</Link>
        </div>
        <p className="finding-meta">
          {s.written} {t.blocksWritten} · {s.checks} {t.checksRun} · {s.rules} {t.rulesWritten}
          {b ? <> · {t.recordedLine}</> : null}
        </p>
        <p style={{ margin: "0 0 6px" }}><strong>{t.landedLabel}.</strong></p>
        {c.landed.mergedPrs.length ? (
          <ul style={{ margin: "0 0 10px", paddingLeft: 18 }}>
            {c.landed.mergedPrs.map(p => (
              <li key={p.number}><a href={p.url}>#{p.number} {p.title}</a> · {t.mergedLine}{p.mergedAt ? ` ${p.mergedAt}` : ""}</li>
            ))}
          </ul>
        ) : <p className="finding-meta">{t.nothingLanded}</p>}
        <p style={{ margin: "0 0 6px" }}><strong>{t.flightLabel}.</strong></p>
        {c.waiting.claims.length || c.waiting.openPrs.length ? (
          <ul style={{ margin: 0, paddingLeft: 18 }}>
            {c.waiting.claims.map(cl => (
              <li key={`c${cl.number ?? cl.block}`}>{cl.number ? <a href={cl.url}>{t.claimLine} #{cl.number}</a> : t.claimLine}: {cl.block}</li>
            ))}
            {c.waiting.openPrs.map(p => (
              <li key={`p${p.number}`}><a href={p.url}>#{p.number} {p.title}</a> · {prState(p)}</li>
            ))}
          </ul>
        ) : <p className="finding-meta">{t.nothingWaiting}</p>}
      </article>
    );
  };

  return (
    <div className="wrap">
      <section className="block">
        <p className="kicker">{t.eyebrow}</p>
        <h1>{t.h1}</h1>
        <p className="lead">{t.lead}</p>
      </section>
      <section className="block">
        <h2>{t.boardH2}</h2>
        <p className="sub">{t.boardLead}</p>
        <div className="finding-list">
          {ranked.map((c, i) => (
            <article className="card" key={c.login}>
              <div className="finding-head">
                <h3>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                    <span>#{i + 1}</span>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={c.avatar} alt="" width={28} height={28} style={{ borderRadius: "50%" }} />
                    <a href={`https://github.com/${c.login}`}>@{c.login}</a>
                  </span>
                </h3>
              </div>
              <p className="finding-meta">{landedScore(c).written} {t.blocksWritten} · {landedScore(c).checks} {t.checksRun} · {landedScore(c).rules} {t.rulesWritten}</p>
            </article>
          ))}
          {waitingOnly.map(c => (
            <article className="card" key={c.login}>
              <div className="finding-head">
                <h3>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={c.avatar} alt="" width={28} height={28} style={{ borderRadius: "50%" }} />
                    <a href={`https://github.com/${c.login}`}>@{c.login}</a>
                  </span>
                </h3>
                <span className="status progress">{t.waitingRank}</span>
              </div>
              <p className="finding-meta">{c.waiting.claims.length} {dict[lang].leaderboard.waitingClaims} · {c.waiting.openPrs.length} {dict[lang].leaderboard.waitingPrs}</p>
            </article>
          ))}
        </div>
      </section>
      <section className="block">
        <h2>{t.everyoneH2}</h2>
        <div className="finding-list">
          {people.slice().sort((a, b) => a.login.localeCompare(b.login)).map(card)}
        </div>
      </section>
    </div>
  );
}
