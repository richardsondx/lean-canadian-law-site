"use client";
import { useState } from "react";
import Link from "next/link";
import CopyBox from "@/components/CopyBox";
import { useLanguage } from "@/components/LanguageProvider";
import { blocks as bakedBlocks, jurisdictions as bakedJurisdictions, counts as bakedCounts, leaderboard, contributionTypes, layers, siteConfig, sponsorCount, supporters, flagSrc, boardEntries, profileExists, activity as bakedActivity, statusClass, blockRulesCount, blockReadiness, mergeBlockContributors, LIFT_TRACK_OPEN } from "@/lib/data";
import { MILESTONE_FAMILY_IDS } from "@/lib/priority";
import AvatarFaces from "@/components/AvatarFaces";
import PersonLine from "@/components/PersonLine";
import PrBadge from "@/components/PrBadge";
import LayerTip from "@/components/LayerTip";
import JurPeople from "@/components/JurPeople";
import JurStatusPill from "@/components/JurStatusPill";
import { useSiteData, updatedLabel, displayStatus, pictureStage, liftClaimFor, liftRecordFor } from "@/lib/site-data";
import { dict, fill, jurName, blockTitle, actLabel, contributionTypesFr, layersFr, layerLabel, rankingRuleFr, flagAlt } from "@/lib/i18n";
import { latestDay } from "@/lib/claims";
import BoardTable from "@/components/BoardTable";
import PriorityWork from "@/components/PriorityWork";
import AgentCopy from "@/components/AgentCopy";
import FoundCarousel from "@/components/FoundCarousel";

export default function HomeView() {
  const [doneOpen, setDoneOpen] = useState(false);
  // Minimize state for Act groups in the Layer 2 and Layer 3 sections:
  // a group whose every block is complete for that layer starts
  // minimized as one compact bar. The record below only stores groups
  // the reader has toggled; anything untouched follows that default.
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({});
  const groupOpen = (key: string, complete: boolean) => openGroups[key] ?? !complete;
  const toggleGroup = (key: string, complete: boolean) => setOpenGroups(s => ({ ...s, [key]: !(s[key] ?? !complete) }));
  const live = useSiteData();
  const picture = live.federalPicture;
  const blocks = live.blocks;
  const jurisdictions = live.jurisdictions;
  const counts = live.counts;
  const activity = live.activity;
  const finishedEvents = live.finishedEvents;
  const done = blocks.filter(b => b.status === "done");
  const taken = (b: (typeof blocks)[number]) => { const st = displayStatus(b, live.claimsByBlock); return st === "claimed" || st === "in-review" || st === "claim-waiting"; };
  const claimed = blocks.filter(taken);
  const unclaimed = blocks.filter(b => displayStatus(b, live.claimsByBlock) === "unclaimed");
  const familyIds = ["ita-cwb", "ita-ccb", "ita-gst-credit", "ita-non-refundable-credits", "ita-seniors-families"];
  const family = blocks.filter(b => familyIds.includes(b.id));
  const familyClaimed = family.filter(taken);
  const familyOpen = family.filter(b => displayStatus(b, live.claimsByBlock) === "unclaimed");
  // The milestone names the first Act group that still has unfinished
  // work. The benefits and credits family is finished, so a fixed
  // family left the line reading 0 taken, 0 untouched.
  const msActGroups: { act: string; items: (typeof blocks)[number][] }[] = [];
  for (const b of blocks) { const g = msActGroups.find(x => x.act === b.act); if (g) g.items.push(b); else msActGroups.push({ act: b.act, items: [b] }); }
  const milestoneGroup = msActGroups.find(g => g.items.some(b => b.status !== "done"));
  const msClaimed = milestoneGroup ? milestoneGroup.items.filter(taken) : [];
  const msOpen = milestoneGroup ? milestoneGroup.items.filter(b => displayStatus(b, live.claimsByBlock) === "unclaimed") : [];
  const jurNotStarted = jurisdictions.filter(j => j.status === "Not started");
  const actOrder = ["Income Tax Act (I-3.3)", "Criminal Code (C-46)"];
  const actGroups = [...actOrder, ...blocks.map(b => b.act).filter(a => !actOrder.includes(a))]
    .filter((a, i, arr) => arr.indexOf(a) === i)
    .map(act => ({ act, items: blocks.filter(b => b.act === act) }))
    .filter(g => g.items.length > 0);
  // Finished blocks grouped by Act: largest group first, ties keep the
  // order the Acts first appear in the registry data.
  const doneGroups = (() => {
    const byAct = new Map<string, typeof done>();
    for (const b of done) {
      if (!byAct.has(b.act)) byAct.set(b.act, []);
      byAct.get(b.act)!.push(b);
    }
    return [...byAct.entries()]
      .map(([act, items], i) => ({ act, items, first: i }))
      .sort((a, b) => b.items.length - a.items.length || a.first - b.first)
      .map(({ act, items }) => ({ act, items }));
  })();
  const liftGroups = (() => {
    const byAct = new Map<string, (typeof blocks)[number][]>();
    for (const b of done) {
      if (!byAct.has(b.act)) byAct.set(b.act, []);
      byAct.get(b.act)!.push(b);
    }
    return [...byAct.entries()]
      .map(([act, items], i) => ({ act, items, first: i }))
      .sort((a, b) => b.items.length - a.items.length || a.first - b.first)
      .map(({ act, items }) => ({ act, items }));
  })();
  const verifs = blocks.reduce((n, b) => n + (b.verifications?.length || 0), 0);
  const rulesTotal = live.rulesWritten ?? boardEntries.reduce((n, e) => n + e.rulesEncoded, 0);
  const blockRules = (b: (typeof blocks)[number]) => live.rulesByBlock[b.id] ?? blockRulesCount(b);
  const doneRules = done.reduce((n, b) => n + (blockRules(b) ?? 0), 0);
  const smallestUnclaimed = unclaimed.map(b => ({ b, r: blockRules(b) })).filter(x => x.r !== null).sort((a, z) => (a.r as number) - (z.r as number))[0]?.b ?? null;
  const chartMax = Math.max(...activity.days.map(d => d.commits), 1);

  const { lang } = useLanguage();
  // Featuring as a contributor takes at least one recorded credit: a
  // block checked, a check of another person's block, or rules written.
  // This is the same rule the leaderboard ranks by (see BoardTable).
  // A holder with no verified work yet is named where claims are shown,
  // never in the contributor stack above the contribution summary.
  const hasCredit = (e: (typeof boardEntries)[number]) => e.verifiedBlocks > 0 || e.judgeRuns > 0 || e.rulesEncoded > 0;
  const creditedContributors = boardEntries.filter(hasCredit);
  const stackFaces = creditedContributors.slice(0, 8);
  const t = dict[lang].home;
  const d = dict[lang].design;
  const c = dict[lang].common;
  const loc = lang === "fr" ? "fr-CA" : "en-US";
  const types = lang === "fr" ? contributionTypesFr : contributionTypes;
  const layerRows = lang === "fr" ? layersFr : layers;
  const pctRaw = (done.length / blocks.length) * 100;
  const pctStr = (lang === "fr" ? pctRaw.toFixed(1).replace(".", ",") + " %" : pctRaw.toFixed(1) + "%");
  const segW = (n: number) => `${(n / blocks.length) * 100}%`;
  const fmt = (n: number) => n.toLocaleString(loc);
  const joinNames = (names: string[]) => names.length < 2 ? names.join("") : names.slice(0, -1).join(", ") + (lang === "fr" ? " et " : " and ") + names[names.length - 1];
  return (<div className="wrap">
    <div className="hero-split">
    <div className="hero hero-compact">
      <p className="eyebrow">{t.eyebrow}</p>
      <h1>{t.h1}</h1>
      <p className="lead">{fill(t.lead, { sections: fmt(counts.sections), subdivisions: fmt(counts.subdivisions), refs: fmt(counts.refsChecked) })}</p>
      <div className="cta-row">
        <Link className="btn red" href="/contribute">{t.ctaBlock}</Link>
        <Link className="btn secondary" href="/sponsors">{t.ctaSponsor}</Link>
      </div>
      <CopyBox compact text={`Read ${siteConfig.domain}/join.txt and follow it.`} />
      <p style={{marginTop:14}}><Link href="/contribute">{t.joinLink}</Link></p>
    </div>
    <aside className="card incentive-panel">
      <h2 className="incentive-title">{t.incentiveTitle}</h2>
      <ul className="incentive-list">
        {t.incentiveLines.map((line, i) => <li key={i}>{line}</li>)}
      </ul>
      <Link className="incentive-cta" href="/contribute">{t.incentiveCta}</Link>
    </aside>
    </div>

    <div className="card progress-card">
      <p className="layer-label" style={{ margin: "0 0 10px" }}>{t.cardLayer1}</p>
      <p className="done-line"><span className="check" aria-hidden="true">✓</span><span><strong>{t.structureState}</strong> {fill(t.structureNote, { sections: fmt(counts.sections) })}</span></p>
      <p className="layer-label" style={{ margin: "22px 0 0" }}>{t.cardLayer2}</p>
      <div className="progress-rules" style={{ marginTop: 10, paddingTop: 0, borderTop: "none" }}>
        <div className="progress-head">
          <p className="progress-title">{fill(t.progressTitle, { done: done.length, total: blocks.length })}</p>
          <p className="progress-pct">{fill(t.progressPct, { pct: pctStr })}</p>
        </div>
        <p className="milestone" style={{ marginTop: 6 }}>{t.progressDefine}</p>
        <div className="segbar" role="img" aria-label={fill(t.progressTitle, { done: done.length, total: blocks.length })}>
          <span className="seg seg-done" style={{ width: segW(done.length) }} />
          <span className="seg seg-claimed" style={{ width: segW(claimed.length) }} />
          <span className="seg seg-open" style={{ width: segW(unclaimed.length) }} />
        </div>
        <div className="legend">
          <span><i className="sw sw-done" />{fill(t.legendDone, { n: done.length })}</span>
          <span><i className="sw sw-claimed" />{fill(t.legendClaimed, { n: claimed.length })}</span>
          <span><i className="sw sw-open" />{fill(t.legendOpen, { n: unclaimed.length })}</span>
        </div>
        {done.length > 0 && (
          <div className="done-block">
            <button type="button" className="done-toggle" aria-expanded={doneOpen} aria-controls="done-breakdown" onClick={() => setDoneOpen(o => !o)}>
              <span className="done-label"><strong>{t.progressFinishedLabel}</strong><span className="done-note"> · {t.progressGroupedByAct}</span></span>
              <span className="done-summary-count">{fill(t.progressFinishedSummary, { done: done.length, acts: doneGroups.length })}</span>
              <span className="done-toggle-action">{doneOpen ? t.progressHideBreakdown : t.progressShowBreakdown}<span className="done-chevron" aria-hidden="true">{doneOpen ? "▴" : "▾"}</span></span>
            </button>
            {doneOpen && (
              <div id="done-breakdown">
                {doneGroups.map(g => (
                  <div className="done-group" key={g.act}>
                    <p className="done-group-head">{actLabel(g.act, lang).replace(/\s*\([^)]*\)\s*$/, "")} · {g.items.length}</p>
                    <div className="done-chips">
                      {g.items.map(b => (
                        <span className="done-chip" key={b.id}><span className="done-check" aria-hidden="true">✓</span><span className="done-name">{blockTitle(b.id, b.title, lang)}</span></span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
        <p className="milestone next-milestone"><strong>{t.milestoneLabel}:</strong> {milestoneGroup ? fill(t.milestoneText2, { group: actLabel(milestoneGroup.act, lang).replace(/\s*\([^)]*\)\s*$/, ""), fam: milestoneGroup.items.length, claimed: msClaimed.length, open: msOpen.length }) : fill(t.milestoneAllDone, { total: blocks.length })}</p>
        {updatedLabel(live.generatedAt, lang) ? <p className="muted" style={{marginTop:8}}>{updatedLabel(live.generatedAt, lang)}</p> : null}
      </div>
      <div className="progress-rules">
        <p className="layer-label" style={{ margin: "0 0 10px" }}>{t.cardLayer3}</p>
        {(() => {
          const liftedN = picture.layers.lifting.blocksLifted;
          const claimedN = picture.layers.lifting.blocksLiftClaimed ?? Object.values(picture.blockLiftClaims ?? {}).filter(x => x.state === "claimed").length;
          const openN = Math.max(0, done.length - liftedN - claimedN);
          const w = (n: number) => done.length > 0 ? `${(n / done.length) * 100}%` : "0%";
          return (<>
            <p className="milestone" style={{ marginTop: 0 }}>{fill(t.liftCardLine, { lifted: liftedN, claimed: claimedN, unclaimed: openN, done: done.length })}</p>
            <div className="segbar slim" role="img" aria-label={t.cardLayer3}>
              <span className="seg seg-done" style={{ width: w(liftedN) }} />
              <span className="seg seg-claimed" style={{ width: w(claimedN) }} />
              <span className="seg seg-open" style={{ width: w(openN) }} />
            </div>
          </>);
        })()}
      </div>

    </div>

    {(() => {
      // Never throws: a value that does not parse as a date yields "",
      // which matches no day. Safari throws on an unparseable date here
      // where Chrome formats it loosely, so an unguarded call can take
      // the whole page down on iPhones only.
      const dayOf = (iso: string) => {
        if (/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso;
        const t = new Date(iso).getTime();
        return Number.isFinite(t) ? new Intl.DateTimeFormat("en-CA", { timeZone: "America/Toronto" }).format(t) : "";
      };
      const dayOrEmpty = (iso: string | null | undefined) => iso ? dayOf(iso) : "";
      const todayKey = dayOf(new Date().toISOString());
      const yKey = dayOf(new Date(Date.now() - 86400000).toISOString());
      // Monday of this week, Toronto. Day keys are en-CA (YYYY-MM-DD),
      // so string comparison orders them.
      const [ty, tm, td] = todayKey.split("-").map(Number);
      const monday = new Date(Date.UTC(ty, tm - 1, td));
      monday.setUTCDate(monday.getUTCDate() - ((monday.getUTCDay() + 6) % 7));
      const weekKey = monday.toISOString().slice(0, 10);
      const inWeek = (key: string) => key >= weekKey && key <= todayKey;
      const evOn = (key: string, match: (en: string) => boolean) => live.finishedEvents.filter(e => e.date === key && match(e.en)).length;
      const evWeek = (match: (en: string) => boolean) => live.finishedEvents.filter(e => inWeek(dayOrEmpty(e.date)) && match(e.en)).length;
      const mergedOn = (key: string) => live.submissions.mergedRecent.filter(p => p.mergedAt && dayOf(p.mergedAt) === key).length;
      const mergedWeek = live.submissions.mergedRecent.filter(p => p.mergedAt && inWeek(dayOf(p.mergedAt))).length;
      const claimsOn = (key: string) => live.submissions.claims.filter(cl => dayOrEmpty(cl.createdAt) === key).length;
      const claimsWeek = live.submissions.claims.filter(cl => inWeek(dayOrEmpty(cl.createdAt))).length;
      const stats = [
        { w: evWeek(en => en.includes("marked done")), y: evOn(yKey, en => en.includes("marked done")), n: evOn(todayKey, en => en.includes("marked done")), label: t.todayBlocks },
        { w: evWeek(en => en.includes("check of")), y: evOn(yKey, en => en.includes("check of")), n: evOn(todayKey, en => en.includes("check of")), label: t.todayChecks },
        { w: mergedWeek, y: mergedOn(yKey), n: mergedOn(todayKey), label: t.todayMerged },
        { w: claimsWeek, y: claimsOn(yKey), n: claimsOn(todayKey), label: t.todayClaims },
      ];
      return (
    <section className="block">
      <p className="kicker">{t.todayKicker}</p>
      <h2>{t.todayH2}</h2>
      <div className="grid c4">
        {stats.map((st, i) => (
          <div className="card" key={i}><div className="stat-num">{st.w}</div><div className="stat-label">{st.label}</div><p className="finding-meta" style={{ margin: "6px 0 0" }}>{fill(t.weekLine, { y: st.y, n: st.n })}</p></div>
        ))}
      </div>
    </section>
      );
    })()}

    <div className="sponsor-band">
      {(() => {
        const sponsorTier = supporters.filter(x => x.tier === "Sponsor" || x.tier === "Lead Sponsor");
        const supporterTier = supporters.filter(x => x.tier === "Supporter");
        const backerTier = supporters.filter(x => x.tier === "Backer");
        return (<>
      <div className="band-group">
        <p className="band-title">{sponsorTier.length === 1 ? t.sponsorThanks : t.sponsorThanksPlural}</p>
        {sponsorTier.length > 0 ? sponsorTier.map(x => (
          <a className="sponsor-hero" key={x.name} href={x.link ?? x.website} target="_blank" rel="noreferrer" aria-label={x.name} style={x.background ? { background: x.background, borderColor: x.background } : undefined}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={x.logo} alt={x.name} />
          </a>
        )) : (<div className="logo-slot">{t.firstLogoHere}</div>)}
      </div>
      <div className="band-group">
        <p className="band-title">{t.supportersHead}</p>
        {supporterTier.length > 0 ? (<div className="logo-slots">
          {supporterTier.map(x => (
            <a className="logo-slot logo-filled" key={x.name} href={x.link ?? x.website} target="_blank" rel="noreferrer" aria-label={x.name} style={x.background ? { background: x.background, borderColor: x.background } : undefined}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={x.logo} alt={x.name} />
            </a>
          ))}
        </div>) : (<div className="logo-slots"><div className="logo-slot" style={{ minWidth: 220 }}>{t.logoHere}</div></div>)}
      </div>
      <div className="band-group">
        <div className="band-head"><p className="band-title">{backerTier.length > 0 ? fill(backerTier.length === 1 ? t.backersCountOne : t.backersCount, { n: backerTier.length }) : t.backersHead}</p><Link href="/sponsors" className="logo-pill">{t.logoPill}</Link></div>
        {backerTier.length > 0 ? (<div className="logo-slots">
          {backerTier.map(x => (
            <a className="logo-slot logo-filled" key={x.name} href={x.link ?? x.website} target="_blank" rel="noreferrer" aria-label={x.name} style={x.background ? { background: x.background, borderColor: x.background } : undefined}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={x.logo} alt={x.name} />
            </a>
          ))}
        </div>) : (<p className="band-note">{fill(t.backerFrom, { price: lang === "fr" ? "250 $" : "$250" })}</p>)}
      </div>
        </>);
      })()}
    </div>

    <section className="block">
      <p className="kicker">{t.boardKicker}</p>
      <h2>{t.boardH2}</h2>
      <p className="sub">{lang === "fr" ? rankingRuleFr : leaderboard.rankingRule}</p>
      <BoardTable limit={10} showHolding={false} />
      <p className="sub" style={{marginTop:24}}><Link href="/contributors">{t.boardFull}</Link></p>
    </section>

    {(() => {
      // The challenge record rides the live JSON (docs/challenge.json
      // in the federal repo, republished on every repo event), so a
      // sponsor naming a challenge, and a challenge completing, update
      // this card with no site deploy. A named challenge whose block
      // has landed is complete and retires on its own. The example
      // advances the same way: past any block already done or under a
      // claim, in milestone family order first, so the card never
      // points an agent at finished work.
      const named = live.challenge.current;
      const namedBlock = named?.blockId ? blocks.find(b => b.id === named.blockId) : undefined;
      const current = named && namedBlock?.status !== "done" ? named : null;
      const openBlock = (id: string) => { const b = blocks.find(x => x.id === id); return b && displayStatus(b, live.claimsByBlock) === "unclaimed" ? b : undefined; };
      const exampleBlock = openBlock(live.challenge.exampleBlockId)
        ?? MILESTONE_FAMILY_IDS.map(openBlock).find(Boolean)
        ?? blocks.find(b => displayStatus(b, live.claimsByBlock) === "unclaimed");
      const shownBlock = current ? (namedBlock ?? exampleBlock) : exampleBlock;
      const shownId = shownBlock?.id ?? live.challenge.exampleBlockId;
      return (
        <div className="card challenge-card">
          <p className="kicker">{t.challengeKicker}</p>
          {current ? (<>
            <h3 className="challenge-title">{current.title}</h3>
            <p className="muted" style={{margin:"0 0 4px"}}>{fill(t.challengeNamedBy, { sponsor: current.sponsor })}</p>
          </>) : (<>
            <p style={{margin:0}}><span className="challenge-example-label">{t.challengeExampleLabel}</span>{" "}
            {shownBlock ? <Link href={`/b/${shownBlock.id}`}>{blockTitle(shownBlock.id, shownBlock.title, lang)}</Link> : shownId}</p>
            <p style={{marginTop:10}}>{t.challengeExampleNote}</p>
          </>)}
          {shownBlock ? <div className="challenge-copy"><AgentCopy blockId={shownBlock.id} /></div> : null}
          <div className="cta-row tight" style={{marginTop:16}}>
            <Link className="btn red" href="/sponsors">{t.challengeNameBtn}</Link>
          </div>
        </div>
      );
    })()}

    <PriorityWork />

    <section className="block">
      <p className="kicker">{t.summaryKicker}</p>
      <h2>{t.summaryH2}</h2>
      <p className="sub">{t.summarySub}</p>
      <div className="grid c4">
        <a className="card card-link" href="/contribute/"><div className="stat-num">{blocks.length}</div><div className="stat-label">{t.statBlocks}</div></a>
        <a className="card card-link" href="/contribute/"><div className="stat-num">{done.length}</div><div className="stat-label">{fill(t.statDone, { rules: doneRules })}</div></a>
        <a className="card card-link" href="/contribute/"><div className="stat-num">{claimed.length}</div><div className="stat-label">{t.statClaimed}</div></a>
        <a className="card card-link" href="/contribute/"><div className="stat-num">{unclaimed.length}</div><div className="stat-label">{t.statUnclaimed}</div></a>
        <a className="card card-link" href="/submissions/"><div className="stat-num">{verifs}</div><div className="stat-label">{t.statVerifs}</div></a>
        <a className="card card-link" href="/jurisdictions/federal/"><div className="stat-num">{counts.dangling}</div><div className="stat-label">{t.statDangling}</div></a>
        <a className="card card-link" href="/jurisdictions/federal/"><div className="stat-num">{counts.defFaultsLocal.toLocaleString(loc)}</div><div className="stat-label">{fill(t.statDefFaults, { n: counts.defFaultsFamily.toLocaleString(loc) })}</div></a>
        <a className="card card-link" href="/jurisdictions/federal/"><div className="stat-num">{counts.shards}</div><div className="stat-label">{t.statShards}</div></a>
      </div>
      <p className="sub" style={{marginTop:24}}>{t.faultPre}<a href="https://github.com/richardsondx/lean-canadian-law/tree/main/results">{t.faultLink}</a>{t.faultPost}</p>
    </section>

    <section className="block" id="federal-map">
      <p className="kicker">{t.mapKicker}</p>
      <h2>{t.mapH2}</h2>
      <p className="sub">{t.mapSub}</p>
      <p className="layer-label layer-label-row"><span>{d.layer1}</span><LayerTip layer={1} /></p>
      <div className="map-grid">
        <div className="card map-panel">
          <div className="map-panel-head"><h3>{t.structTitle}</h3><span className="status done">{t.structTag}</span></div>
          <div className="shape-bars">
            <div className="shape-group">
              <p className="shape-label">{t.shapeInstLabel}</p>
              <div className="shape-bar" role="img" aria-label={`${t.shapeInstLabel}: ${fill(t.shapeActsLabel, { n: fmt(counts.acts) })}, ${fill(t.shapeRegsLabel, { n: fmt(counts.regs) })}`}>
                <span className="shape-seg seg-ink" style={{ width: `${(counts.acts / (counts.acts + counts.regs)) * 100}%` }} />
                <span className="shape-seg seg-gold" style={{ width: `${(counts.regs / (counts.acts + counts.regs)) * 100}%` }} />
              </div>
              <div className="legend shape-legend">
                <span><i className="sw sw-ink" />{fill(t.shapeActsLabel, { n: fmt(counts.acts) })}</span>
                <span><i className="sw sw-gold" />{fill(t.shapeRegsLabel, { n: fmt(counts.regs) })}</span>
              </div>
              <p className="shape-note">{fill(t.shapeInstNote, { total: fmt(counts.instruments) })}</p>
            </div>
            <div className="shape-group">
              <p className="shape-label">{t.shapeSecLabel}</p>
              <div className="shape-bar" role="img" aria-label={`${t.shapeSecLabel}: ${fill(t.shapeLiveLabel, { n: fmt(counts.liveSections) })}, ${fill(t.shapeRepealedLabel, { n: fmt(counts.repealedSections) })}`}>
                <span className="shape-seg seg-red" style={{ width: `${(counts.liveSections / counts.sections) * 100}%` }} />
                <span className="shape-seg seg-slate" style={{ width: `${(counts.repealedSections / counts.sections) * 100}%` }} />
              </div>
              <div className="legend shape-legend">
                <span><i className="sw sw-done" />{fill(t.shapeLiveLabel, { n: fmt(counts.liveSections) })}</span>
                <span><i className="sw sw-slate" />{fill(t.shapeRepealedLabel, { n: fmt(counts.repealedSections) })}</span>
              </div>
            </div>
            <p className="shape-caption">{t.structNote}</p>
            <div className="shape-group">
              <p className="shape-label">{d.tablesLabel}</p>
              <div className="shape-bar" role="img" aria-label={`${d.tablesLabel}: ${fmt(picture.layers.structural.tablesResolved)} / ${fmt(picture.layers.structural.tablesTotal)}`}>
                <span className="shape-seg seg-red" style={{ width: `${(picture.layers.structural.tablesResolved / picture.layers.structural.tablesTotal) * 100}%` }} />
              </div>
              <p className="shape-note">{fmt(picture.layers.structural.tablesResolved)} / {fmt(picture.layers.structural.tablesTotal)}</p>
            </div>
            <div className="shape-group">
              <p className="shape-label">{d.defsLabel}</p>
              <div className="shape-bar" role="img" aria-label={`${d.defsLabel}: ${fmt(picture.layers.structural.definitionsClosed)} / ${fmt(picture.layers.structural.definitionsTotal)}`}>
                <span className="shape-seg seg-red" style={{ width: `${(picture.layers.structural.definitionsClosed / picture.layers.structural.definitionsTotal) * 100}%` }} />
              </div>
              <p className="shape-note">{fmt(picture.layers.structural.definitionsClosed)} / {fmt(picture.layers.structural.definitionsTotal)}</p>
            </div>
            <p className="shape-caption">{d.closureScopeLine}</p>
            <p className="shape-caption">{fill(d.noFederalLine, { n: fmt(picture.layers.structural.definitionsNoFederal ?? Math.max(0, picture.layers.structural.definitionsTotal - picture.layers.structural.definitionsClosed)) })}<br />{fill(d.dupLine, { n: fmt(picture.layers.structural.duplicatesFederal) })}<br />{fill(d.danglingLine, { n: fmt(picture.layers.structural.danglingRefs), m: fmt(picture.layers.structural.refsToTombstones) })}</p>
          </div>
          <ul className="map-stats">
            <li><strong>{fmt(counts.sections)}</strong>{t.structSections}</li>
            <li><strong>{fmt(counts.instruments)}</strong>{fill(t.structInstruments, { acts: fmt(973), regs: fmt(4901) })}</li>
            <li><strong>{fmt(counts.subdivisions)}</strong>{t.structSubdivisions}</li>
            <li><strong>{fmt(counts.refsChecked)}</strong>{t.structRefs}</li>
          </ul>
        </div>
        <div className="card map-panel">
          <h3>{fill(t.jurTilesTitle, { total: jurisdictions.length })}</h3>
          <div className="tiles">
            {jurisdictions.map(j => (
              <Link key={j.slug} href={`/jurisdictions/${j.slug}`} className={`tile ${j.status === "Done" ? "tile-done" : j.status === "In progress" ? "tile-progress" : "tile-open"}`}>
                <span className="tile-name">{jurName(j.slug, j.name, lang)}</span>
                <span className="tile-status">{c.jurStatus[j.status] ?? j.status}</span>
                {j.people && j.people.length > 0 && <AvatarFaces people={j.people.map(p => ({ github: p.login, avatar: p.avatar }))} />}
              </Link>
            ))}
          </div>
          <p style={{ marginTop: 12 }}>{t.jurTilesNote}</p>
        </div>
      </div>
      <p className="layer-label layer-label-row"><span>{d.layer2}</span><LayerTip layer={2} /></p>
      <div className="card map-panel rules-panel">
        <h3>{t.rulesTitle}</h3>
        <p className="rules-intro">{t.rulesNote}</p>
        <div className="segbar" role="img" aria-label={fill(t.progressTitle, { done: done.length, total: blocks.length })} style={{ marginTop: 14 }}>
          <span className="seg seg-done" style={{ width: segW(done.length) }} />
          <span className="seg seg-claimed" style={{ width: segW(claimed.length) }} />
          <span className="seg seg-open" style={{ width: segW(unclaimed.length) }} />
        </div>
        <div className="legend">
          <span><i className="sw sw-done" />{fill(t.legendDone, { n: done.length })}</span>
          <span><i className="sw sw-claimed" />{fill(t.legendClaimed, { n: claimed.length })}</span>
          <span><i className="sw sw-open" />{fill(t.legendOpen, { n: unclaimed.length })}</span>
        </div>
        {actGroups.map(g => {
          const gDone = g.items.filter(b => b.status === "done").length;
          const gTaken = g.items.filter(b => { const st = displayStatus(b, live.claimsByBlock); return st === "claimed" || st === "in-review" || st === "claim-waiting"; }).length;
          const gOpen = g.items.filter(b => displayStatus(b, live.claimsByBlock) === "unclaimed").length;
          const gRules = g.items.reduce((n, b) => n + (live.rulesByBlock[b.id] ?? blockRulesCount(b) ?? 0), 0);
          const gCounts = <>{fill(t.actPieces, { n: g.items.length })} · {fill(gDone === 1 ? t.actProgressDoneOne : t.actProgressDone, { n: gDone })} · {fill(t.actProgressTaken, { n: gTaken })} · {fill(gOpen === 1 ? t.actProgressOpenOne : t.actProgressOpen, { n: gOpen })}{gRules > 0 ? ` · ${fill(gRules === 1 ? t.actProgressRulesOne : t.actProgressRules, { n: gRules })}` : ""}</>;
          // Layer 2 completeness: every block in the Act is done.
          const gComplete = g.items.length > 0 && gDone === g.items.length;
          const gKey = `l2:${g.act}`;
          const gExpanded = groupOpen(gKey, gComplete);
          const gPeople = [...new Map(g.items.flatMap(b => mergeBlockContributors(b, live.contributorsByBlock[b.id] ?? [])).map(p => [p.github, p] as const)).values()];
          if (gComplete && !gExpanded) {
            return (
              <div className="act-group" key={g.act}>
                <button type="button" className="act-bar" aria-expanded={false} onClick={() => toggleGroup(gKey, gComplete)}>
                  <span className="act-bar-name">{actLabel(g.act, lang)}</span>
                  <span className="status done">{d.groupComplete}</span>
                  <span className="act-progress">{gCounts}</span>
                  {gPeople.length > 0 && <span className="act-bar-people"><AvatarFaces people={gPeople} links={false} />{fill(gPeople.length === 1 ? d.groupContributorOne : d.groupContributors, { n: gPeople.length })}</span>}
                  <span className="act-bar-action">{d.showBlocks}<span className="done-chevron" aria-hidden="true">▾</span></span>
                </button>
              </div>
            );
          }
          return (
            <div className="act-group" key={g.act}>
              <div className="act-head">
                <h4>{actLabel(g.act, lang)}</h4>
                <p className="act-progress">{gCounts}</p>
                {gComplete && <button type="button" className="act-min-btn" aria-expanded={true} onClick={() => toggleGroup(gKey, gComplete)}>{d.hideBlocks}<span className="done-chevron" aria-hidden="true">▴</span></button>}
              </div>
              <div className="bt-grid">
                {g.items.map(b => {
                  const r = blockReadiness(b);
                  const rules = live.rulesByBlock[b.id] ?? r.rules;
                  const ready = r.judged ? t.readyJudged : r.secondReader ? t.readySecondReader : rules !== null && rules > 0 ? t.readyWrittenOnly : null;
                  const people = mergeBlockContributors(b, live.contributorsByBlock[b.id] ?? []);
                  const claim = live.claimsByBlock[b.id] ?? null;
                  // The one person the card names: the writer on a done
                  // block, the claimant on a claimed one. The rest of
                  // the block's people stay in the face stack below.
                  const primary = b.status === "done"
                    ? (people.find(p => p.role === "writer") ?? people[0] ?? null)
                    : (claim ? { github: claim.author, role: "claimant" as string | null } : (people.find(p => p.role === "holder" || p.role === "claimant") ?? null));
                  const rest = primary ? people.filter(p => p.github !== primary.github) : people;
                  // The claim clock, discreet: the lease runs 48 hours from
                  // the last recorded progress. The base is the latest of
                  // the claim date, the registry's last update, and the
                  // claim's lastProgress date when the generator publishes
                  // one (the holder's latest progress comment on the claim
                  // issue, or the last update on the holder's pull request
                  // under the claim); for a claim still waiting on the
                  // registry, the base starts from the claim's filing date,
                  // with lastProgress counting the same way.
                  const dispSt = displayStatus(b, live.claimsByBlock);
                  let clock: string | null = null;
                  if (dispSt === "claimed" || dispSt === "claim-waiting") {
                    const base = dispSt === "claimed"
                      ? latestDay(b.claimedOn, b.updated, claim?.lastProgress) ?? claim?.createdAt ?? null
                      : latestDay(claim?.createdAt, b.claimedOn, claim?.lastProgress);
                    if (base) {
                      const exp = new Date(base + "T12:00:00"); exp.setDate(exp.getDate() + 2);
                      const expStr = exp.toISOString().slice(0, 10);
                      const todayStr = new Date().toISOString().slice(0, 10);
                      const dateTxt = exp.toLocaleDateString(loc, { month: "short", day: "numeric" });
                      clock = expStr >= todayStr ? fill(t.claimClock, { date: dateTxt }) : fill(t.claimClockLapsed, { date: dateTxt });
                    }
                  }
                  // While a block is in review, its merged count is
                  // still zero; the count that means anything is the
                  // one in its open pull request, published on the
                  // block as prRules with the PR number in pr (the
                  // claim's PR is the fallback for the number).
                  const prNum = dispSt === "in-review" ? (b.pr ?? claim?.pr ?? null) : null;
                  // The chip every taken tile should carry: the claim's
                  // own PR when the record has one, else the open PR
                  // the submissions list ties to this block.
                  const tilePr = claim?.pr ?? live.prsByBlock?.[b.id] ?? null;
                  const prRules = prNum !== null && typeof b.prRules === "number" ? b.prRules : null;
                  return (
                    <Link key={b.id} href={b.status === "done" ? `/b/${b.id}/judge` : `/b/${b.id}/write`} className={`btile btile-${displayStatus(b, live.claimsByBlock)}`}>
                      <span className="btile-name">{blockTitle(b.id, b.title, lang)}</span>
                      <span className="btile-meta"><span className={`status ${statusClass(displayStatus(b, live.claimsByBlock))}`}>{c.blockStatus[displayStatus(b, live.claimsByBlock)] ?? displayStatus(b, live.claimsByBlock)}</span>{prRules !== null && prNum !== null ? <span className="btile-count">{fill(t.tileRulesInPr, { n: prRules, pr: prNum })}</span> : rules !== null && <span className="btile-count">{fill(t.tileRules, { n: rules })}</span>}</span>
                      {ready && <span className="btile-ready">{ready}</span>}
                      {b.status === "done" && <span className="btile-ready">{pictureStage(picture, b.id) === "logic-lifted" ? d.stageLifted : pictureStage(picture, b.id) === "bilingual-m3-verified" ? d.stageBilingual : d.stageProse}</span>}
                      {(primary || tilePr) ? (
                        <span className="person-row">
                          {primary && <PersonLine github={primary.github} role={primary.role ? (t.cardRoles[primary.role] ?? null) : null} links={false} />}
                          {tilePr ? <PrBadge n={tilePr} /> : null}
                        </span>
                      ) : null}
                      {clock && <span className="btile-clock">{clock}</span>}
                      {rest.length > 0 && <AvatarFaces people={rest} links={false} />}
                    </Link>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
      <p id="layer3" className="layer-label layer-label-row"><span>{d.layer3}</span><LayerTip layer={3} /></p>
      <div className="card map-panel">
        <p style={{ margin: 0 }}>{fill(d.liftingLine, { done: picture.layers.coverage.blocksDone, lifted: picture.layers.lifting.blocksLifted, bilingual: picture.layers.lifting.bilingualVerified })}</p>
        {(() => {
          const doneCount = blocks.filter(b => b.status === "done").length;
          const liftedN = picture.layers.lifting.blocksLifted;
          const claimedN = picture.layers.lifting.blocksLiftClaimed ?? Object.values(picture.blockLiftClaims ?? {}).filter(c => c.state === "claimed").length;
          const openN = Math.max(0, doneCount - liftedN - claimedN);
          const w = (n: number) => doneCount > 0 ? `${(n / doneCount) * 100}%` : "0%";
          return (<>
            <div className="segbar" role="img" aria-label={d.layer3} style={{ marginTop: 14 }}>
              <span className="seg seg-done" style={{ width: w(liftedN) }} />
              <span className="seg seg-claimed" style={{ width: w(claimedN) }} />
              <span className="seg seg-open" style={{ width: w(openN) }} />
            </div>
            <div className="legend">
              <span><i className="sw sw-done" />{fill(d.liftLegendLifted, { n: liftedN })}</span>
              <span><i className="sw sw-claimed" />{fill(d.liftLegendClaimed, { n: claimedN })}</span>
              <span><i className="sw sw-open" />{fill(d.liftLegendOpen, { n: openN })}</span>
            </div>
          </>);
        })()}
        <div style={{ marginTop: 6 }}>
          {liftGroups.map(g => {
            const gLifted = g.items.filter(b => pictureStage(picture, b.id) !== "prose-encoded").length;
            const gClaimed = g.items.filter(b => liftClaimFor(picture, b.id)).length;
            const gOpen = g.items.length - gLifted - gClaimed;
            const gCounts = <>{fill(t.actPieces, { n: g.items.length })} · {fill(d.liftLegendLifted, { n: gLifted })} · {fill(d.liftLegendClaimed, { n: gClaimed })} · {fill(d.liftLegendOpen, { n: gOpen })}</>;
            // Layer 3 completeness: every block in the group is lifted
            // (nothing lift claimed, nothing unclaimed), the same
            // counts this group's own header line shows.
            const gComplete = g.items.length > 0 && gLifted === g.items.length && gClaimed === 0 && gOpen === 0;
            const gKey = `l3:${g.act}`;
            const gExpanded = groupOpen(gKey, gComplete);
            const gPeople = [...new Map(g.items.flatMap(b => mergeBlockContributors(b, live.contributorsByBlock[b.id] ?? [])).map(p => [p.github, p] as const)).values()];
            if (gComplete && !gExpanded) {
              return (
                <div className="act-group" key={g.act}>
                  <button type="button" className="act-bar" aria-expanded={false} onClick={() => toggleGroup(gKey, gComplete)}>
                    <span className="act-bar-name">{actLabel(g.act, lang)}</span>
                    <span className="status done">{d.groupComplete}</span>
                    <span className="act-progress">{gCounts}</span>
                    {gPeople.length > 0 && <span className="act-bar-people"><AvatarFaces people={gPeople} links={false} />{fill(gPeople.length === 1 ? d.groupContributorOne : d.groupContributors, { n: gPeople.length })}</span>}
                    <span className="act-bar-action">{d.showBlocks}<span className="done-chevron" aria-hidden="true">▾</span></span>
                  </button>
                </div>
              );
            }
            return (
              <div className="act-group" key={g.act}>
                <div className="act-head">
                  <h4>{actLabel(g.act, lang)}</h4>
                  <p className="act-progress">{gCounts}</p>
                  {gComplete && <button type="button" className="act-min-btn" aria-expanded={true} onClick={() => toggleGroup(gKey, gComplete)}>{d.hideBlocks}<span className="done-chevron" aria-hidden="true">▴</span></button>}
                </div>
                <div className="bt-grid">
                  {g.items.map(b => {
                    const stage = pictureStage(picture, b.id);
                    const rules = blockRules(b);
                    const lc = stage === "prose-encoded" ? liftClaimFor(picture, b.id) : null;
                    const lcPr = lc?.pr ?? live.prsByBlock?.[b.id] ?? null;
                    const rec = liftRecordFor(picture, b.id);
                    return (
                      <Link key={b.id} href={`/b/${b.id}/lift`} className={stage !== "prose-encoded" ? "btile btile-done" : lc ? "btile btile-claim-waiting" : "btile btile-unclaimed"}>
                        <span className="btile-name">{blockTitle(b.id, b.title, lang)}</span>
                        <span className="btile-meta">{stage !== "prose-encoded" ? <span className="status done">{stage === "logic-lifted" ? d.stageLifted : d.stageBilingual}</span> : lc ? <span className="status progress">{d.liftPillClaimed}</span> : <span className={`status ${statusClass("unclaimed")}`}>{d.liftUnclaimed}</span>}{rules !== null && <span className="btile-count">{fill(t.tileRules, { n: rules })}</span>}</span>
                        {stage === "prose-encoded" && <span className="btile-ready">{d.stageProse}</span>}
                        {stage !== "prose-encoded" && rec?.lifter ? (
                          <span className="person-row">
                            <PersonLine github={rec.lifter} role={t.cardRoles.lifter} links={false} />
                            {rec.liftPr ? <PrBadge n={rec.liftPr} /> : null}
                          </span>
                        ) : lc ? (
                          <span className="person-row">
                            <PersonLine github={lc.claimant} role={t.cardRoles.liftClaimant} links={false} />
                            {lcPr ? <PrBadge n={lcPr} /> : null}
                          </span>
                        ) : null}
                      </Link>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
        <p style={{ marginTop: 14, marginBottom: 0 }}>{LIFT_TRACK_OPEN ? d.liftGateOpen : d.liftGate} <Link href="/contribute#tracks">{d.tracksLink}</Link> · <Link href="/faq">{d.faqStagesLink}</Link></p>
      </div>
      <p className="layer-label layer-label-row"><span>{d.layer4}</span><LayerTip layer={4} /></p>
      <div className="card map-panel">
        <p style={{ margin: 0 }}>{fill(d.coherenceLine, { m3: picture.layers.coherence.crossRegimeProofs, b: picture.layers.coherence.bilingualProofs })}</p>
        <ul className="activity-list" style={{ marginTop: 12 }}>
          {picture.layers.coherence.findings.map((f, i) => (
            <li key={i}><span className="badge">{f.foundBy === "audit" ? d.foundAudit : f.foundBy === "m2" ? d.foundM2 : f.foundBy === "m3" ? d.foundM3 : d.foundLean}</span> {lang === "fr" ? f.title.fr : f.title.en}</li>
          ))}
        </ul>
        <p style={{ marginTop: 14, marginBottom: 0 }}><Link href="/findings">{d.seeFindings}</Link> · <Link href="/report">{d.reportFlawCta}</Link></p>
      </div>
      <p className="gap-line">{fill(t.gapLine, { open: unclaimed.length, total: blocks.length, jur: jurNotStarted.length, jurTotal: jurisdictions.length })} <Link href="/contribute">{t.gapCta}</Link></p>
    </section>

    <FoundCarousel />

    <section className="block" id="day-by-day">
      <p className="kicker">{t.dailyKicker}</p>
      <h2>{t.dailyH2}</h2>
      <p className="sub">{t.dailySub}</p>
      <div className="grid c2">
        <div className="card">
          <h3>{t.goalTitle}</h3>
          <div className="stat-num" style={{marginTop:10}}>{fill(t.goalSettled, { done: done.length, total: blocks.length })}</div>
          <div className="segbar" role="img" aria-label={fill(t.goalSettled, { done: done.length, total: blocks.length })}>
            <span className="seg seg-done" style={{ width: segW(done.length) }} />
            <span className="seg seg-claimed" style={{ width: segW(claimed.length) }} />
            <span className="seg seg-open" style={{ width: segW(unclaimed.length) }} />
          </div>
          <div className="legend">
            <span><i className="sw sw-done" />{fill(t.legendDone, { n: done.length })}</span>
            <span><i className="sw sw-claimed" />{fill(t.legendClaimed, { n: claimed.length })}</span>
            <span><i className="sw sw-open" />{fill(t.legendOpen, { n: unclaimed.length })}</span>
          </div>
          <p style={{ marginTop: 14 }}>{fill(t.goalRules, { n: rulesTotal })}</p>
        </div>
        <div className="card">
          <h3>{t.chartTitle}</h3>
          <div className="daychart" role="img" aria-label={t.chartTitle}>
            {activity.days.map((d, i) => (
              <div className="daycol" key={d.date}>
                <span className="daycount">{d.commits}</span>
                <div className="daytrack"><div className={`daybar${i === activity.days.length - 1 ? " last" : ""}`} style={{ height: `${Math.max(6, (d.commits / chartMax) * 100)}%` }} /></div>
                <span className="daylabel">{new Date(d.date + "T12:00:00").toLocaleDateString(loc, { month: "short", day: "numeric" })}</span>
              </div>
            ))}
          </div>
          <p style={{ marginTop: 12 }}>{fill(t.chartCaption, { total: activity.total, from: new Date(activity.from + "T12:00:00").toLocaleDateString(loc, { year: "numeric", month: "long", day: "numeric" }), to: new Date(activity.to + "T12:00:00").toLocaleDateString(loc, { year: "numeric", month: "long", day: "numeric" }), on: new Date(activity.generatedOn + "T12:00:00").toLocaleDateString(loc, { year: "numeric", month: "long", day: "numeric" }) })}</p>
        </div>
      </div>
      <h3 style={{ marginTop: 34 }}>{t.finishedH3}</h3>
      <ul className="activity-list">
        {finishedEvents.slice(0, 5).map((ev, i) => (
          <li key={i}>
            <span className="activity-date">{ev.date ? new Date(ev.date + "T12:00:00").toLocaleDateString(loc, { year: "numeric", month: "long", day: "numeric" }) : t.dateNotRecorded}: </span>
            {lang === "fr" ? ev.fr : ev.en}{" "}
            <Link href={`/b/${ev.blockId}`}>{blockTitle(ev.blockId, blocks.find(b => b.id === ev.blockId)?.title ?? ev.blockId, lang)}</Link>{" "}
            · <Link href={`/a/${ev.github}`}>@{ev.github}</Link>
          </li>
        ))}
      </ul>
      <p style={{ marginTop: 16 }}><Link href="/stats">{t.statsLink}</Link></p>
    </section>

    <section className="block">
      <p className="kicker">{t.jurKicker}</p>
      <h2>{t.jurH2}</h2>
      <p className="sub">{t.jurSub}</p>
      <div className="grid c3">
        {jurisdictions.map(j => (
          <Link className="card jur-card" key={j.slug} href={`/jurisdictions/${j.slug}`}>
            <div className="jur-head">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="flag" src={flagSrc(j)} alt={flagAlt(j.slug, j.name, lang)} />
              <h3>{jurName(j.slug, j.name, lang)}</h3>
            </div>
            <p style={{marginBottom:10}}>{j.repoName}</p>
            <JurStatusPill status={j.status} />
            <JurPeople people={j.people} />
            {j.status === "Permission needed" && (lang === "fr" ? j.reasonFr : j.reasonEn) ? <p style={{marginTop:10}}>{lang === "fr" ? j.reasonFr : j.reasonEn}</p> : null}
            {j.status === "Claimed" ? <p style={{marginTop:10}}>{dict[lang].jurisdictions.claimedNote}</p> : null}
          </Link>
        ))}
      </div>
    </section>

    <section className="block">
      <p className="kicker">{t.howKicker}</p>
      <h2>{t.howH2}</h2>
      <ol className="steps">
        {t.steps.map((s, i) => <li key={i}>{s}</li>)}
      </ol>
      <div className="grid c3">
        {unclaimed.slice(0,6).map(b => (
          <div className="card" key={b.id}><h3><Link href={`/b/${b.id}`}>{blockTitle(b.id, b.title, lang)}</Link></h3><p>{actLabel(b.act, lang)}. {b.scope}</p><p style={{marginTop:10}}><span className="status">{c.blockStatus.unclaimed}</span></p></div>
        ))}
      </div>
      <p className="sub" style={{marginTop:24}}><Link href="/contribute">{fill(t.allBlocksLink, { n: blocks.length })}</Link></p>
    </section>

    <section className="block">
      <p className="kicker">{t.verifKicker}</p>
      <h2>{t.verifH2}</h2>
      <p className="sub">{t.verifSub}</p>
      <div className="grid c2">
        {layerRows.map(([n,tt,d]) => (<div className="card" key={n}><p className="num">{layerLabel(lang, n)}: {tt}</p><p>{d}</p></div>))}
      </div>
      <p className="sub" style={{marginTop:24}}>{t.noSignoff}</p>
    </section>

    <section className="block">
      <p className="kicker">{t.waysKicker}</p>
      <h2>{t.waysH2}</h2>
      <p className="sub">{t.waysSub}</p>
      <div className="grid c2">
        {types.map(x => (<div className="card" key={x.name}><h3>{x.name}</h3><p>{x.detail}</p></div>))}
      </div>
      <p className="sub" style={{marginTop:24}}>{t.flawPre}<Link href="/report">{t.flawLink}</Link>{t.flawPost}</p>
    </section>

    <section className="block">
      <div className="support-banner">
        <p>{t.supportText}</p>
        <Link className="btn red" href="/sponsors">{t.supportBtnShort}</Link>
      </div>
    </section>

    <section className="block">
      <h2>{t.startH2}</h2>
      <p className="sub">{smallestUnclaimed ? fill(t.startSub, { n: unclaimed.length, smallest: blockTitle(smallestUnclaimed.id, smallestUnclaimed.title, lang) }) : fill(t.startSubPlain, { n: unclaimed.length })}</p>
      <CopyBox text={`Read ${siteConfig.domain}/join.txt and follow it.`} />
    </section>
  </div>);
}
