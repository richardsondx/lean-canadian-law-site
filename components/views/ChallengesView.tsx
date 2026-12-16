"use client";
import { displayDate, timeZone } from "@/lib/toronto.mjs";
import Link from "next/link";
import { useLanguage } from "@/components/LanguageProvider";
import { useSiteData, type ChallengeWrite, type ChallengeLift, type ChallengeCompleted } from "@/lib/site-data";
import { dict, fill, actLabel } from "@/lib/i18n";

function groupByAct<T extends { act: string }>(items: T[]): { act: string; items: T[] }[] {
  const byAct = new Map<string, T[]>();
  for (const it of items) {
    const g = byAct.get(it.act);
    if (g) g.push(it);
    else byAct.set(it.act, [it]);
  }
  return [...byAct.entries()].map(([act, items]) => ({ act, items }));
}

function Bar({ pct }: { pct: number }) {
  return (<span className="ch-prog"><span className="ch-bar"><span className="ch-fill" style={{ width: `${pct}%` }} /></span></span>);
}

export default function ChallengesView() {
  const { lang } = useLanguage();
  const t = dict[lang].challenges;
  const live = useSiteData();
  const ch = live.challenges;
  const fr = lang === "fr";
  const fmtWhen = (iso: string) => new Date(iso).toLocaleString(fr ? "fr-CA" : "en-CA", { timeZone, month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" }) + (fr ? " HE" : " ET");
  const fmtDay = (iso: string) => displayDate(iso, fr ? "fr-CA" : "en-US", { year: "numeric", month: "long", day: "numeric" });
  const liftIds = new Set(ch.lift.map(e => e.blockId));
  const activeNamed = ch.sponsorNamed.filter(e => e.status === "active");

  const writeRow = (w: ChallengeWrite) => {
    const login = w.holder ? w.holder.replace(/^@/, "") : null;
    return (
      <div className="ch-row" key={w.blockId}>
        <div>
          <div className="ch-title"><Link href={`/b/${w.blockId}`}>{w.title}</Link></div>
          <div className="ch-sub">{w.status === "claimed" ? t.workClaimOpen : t.workNoClaim}</div>
          {login ? (<div className="ch-holder">{/* eslint-disable-next-line @next/next/no-img-element */}<img className="avatar" src={`https://github.com/${login}.png?size=64`} alt={`@${login}`} width={22} height={22} loading="lazy" /><Link href={`/a/${login}`}>@{login}</Link></div>) : null}
          <div className="ch-prog-row"><Bar pct={w.percentComplete} /><span className="ch-pct">{fill(t.pctComplete, { n: w.percentComplete })}</span></div>
        </div>
        <span className="ch-pill avail">{t.availPill}</span>
      </div>
    );
  };
  const liftRow = (e: ChallengeLift) => (
    <div className="ch-row" key={e.blockId}>
      <div>
        <div className="ch-title"><Link href={`/b/${e.blockId}`}>{e.title}</Link>{e.order <= 3 ? <span className="ch-first"> {t.firstInLine}</span> : null}</div>
        <div className="ch-sub">{fill(t.liftSub, { n: e.rules })}</div>
        <div className="ch-prog-row"><Bar pct={e.percentComplete} /><span className="ch-pct">{fill(t.pctComplete, { n: e.percentComplete })}</span></div>
      </div>
      <span className="ch-pill avail">{t.availPill}</span>
    </div>
  );
  const completedRow = (c: ChallengeCompleted) => (
    <div className="ch-row" key={c.kind + c.blockId}>
      <div>
        <div className="ch-title"><Link href={`/b/${c.blockId}`}>{c.title}</Link></div>
        <div className="ch-sub">{c.kind === "lift" ? t.completedLiftSub : t.completedWriteSub}{c.kind === "write" && liftIds.has(c.blockId) ? <> {t.movedToLift}</> : null}</div>
        <div className="ch-prog-row"><Bar pct={100} /><span className="ch-pct">{fill(t.pctComplete, { n: 100 })}{c.finishedOn ? <>, {fmtDay(c.finishedOn)}</> : null}</span></div>
      </div>
      {c.sponsor ? <span className="ch-pill sponsored">{fill(t.sponsoredPill, { sponsor: c.sponsor })}</span> : <span className="ch-pill none">{t.noSponsorPill}</span>}
    </div>
  );

  return (
    <div className="wrap">
      <section className="block">
        <h1>{t.h1}</h1>
        <p className="lead">{t.intro}</p>
        {live.challengesLive && live.generatedAt ? <p className="sub">{fill(t.updatedLive, { when: fmtWhen(live.generatedAt) })}</p> : live.challengesSnapshotAt ? <p className="sub">{fill(t.snapshotNote, { when: fmtWhen(live.challengesSnapshotAt) })}</p> : null}
        <div className="card" style={{ marginTop: 18 }}>
          <p style={{ marginTop: 0 }}><strong>{t.legendTitle}</strong></p>
          <p><span className="ch-pill avail">{t.availPill}</span> {t.legendPill}</p>
          <p>{t.legendPct}</p>
          <p style={{ marginBottom: 0 }}>{t.legendDone}</p>
        </div>
      </section>

      <section className="block">
        <h2>{t.namedH2}</h2>
        {activeNamed.length === 0 ? (
          <div className="card"><p style={{ margin: 0 }}>{t.namedEmpty}</p><p className="sub" style={{ marginBottom: 0 }}>{t.namedEmptyNote}</p></div>
        ) : activeNamed.map(e => (
          <div className="ch-row" key={e.blockId + e.kind}>
            <div>
              <div className="ch-title"><Link href={`/b/${e.blockId}`}>{e.title}</Link></div>
              <div className="ch-sub">{actLabel(e.act, lang)}</div>
              <div className="ch-prog-row"><Bar pct={e.percentComplete} /><span className="ch-pct">{fill(t.pctComplete, { n: e.percentComplete })}</span></div>
            </div>
            <span className="ch-pill sponsored">{fill(t.sponsoredPill, { sponsor: e.sponsor })}</span>
          </div>
        ))}
      </section>

      <section className="block">
        <h2>{t.writeH2}</h2>
        <p className="sub">{fill(t.writeIntro, { n: ch.write.length })}</p>
        {groupByAct(ch.write).map(g => (
          <div key={g.act}>
            <h3 className="ch-act">{actLabel(g.act, lang)}</h3>
            {g.items.map(writeRow)}
          </div>
        ))}
      </section>

      <section className="block">
        <h2>{t.liftH2}</h2>
        <p className="sub">{fill(t.liftIntro, { n: ch.lift.length })}</p>
        {groupByAct(ch.lift).map(g => (
          <div key={g.act}>
            <h3 className="ch-act">{actLabel(g.act, lang)}</h3>
            {g.items.map(liftRow)}
          </div>
        ))}
      </section>

      <section className="block">
        <h2>{t.completedH2}</h2>
        <p className="sub">{t.completedIntro}</p>
        {groupByAct(ch.completed).map(g => (
          <div key={g.act}>
            <h3 className="ch-act">{actLabel(g.act, lang)}</h3>
            {g.items.map(completedRow)}
          </div>
        ))}
      </section>

      <section className="block">
        <h2>{t.becomeH2}</h2>
        <p>{t.becomeText} <Link href="/sponsors">{t.sponsorsPageLink}</Link>.</p>
      </section>
    </div>
  );
}
