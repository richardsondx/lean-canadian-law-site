"use client";
import Link from "next/link";
import { useCivic } from "../Civic";
import JudgeQueue from "@/components/JudgeQueue";
import ReviewQueue from "@/components/ReviewQueue";
import { contributionTypes, LIFT_TRACK_OPEN } from "@/lib/data";
import { contributionTypesFr, dict, fill } from "@/lib/i18n";

export default function ContributorGuide() {
  const { tr, lang } = useCivic();
  const t = dict[lang].contribute;
  const j = dict[lang].join;
  const types = lang === "fr" ? contributionTypesFr : contributionTypes;
  return (
    <div className="wrap">
      <section className="block">
        <Link href="/contribute/#layers">← {tr("Choose a block", "Choisir un bloc")}</Link>
        <h1>{tr("Contributor guide", "Guide de contribution")}</h1>
      </section>
      <JudgeQueue />
      <ReviewQueue />
      <section className="block">
        <p className="kicker">{j.nextKicker}</p>
        <h2>{j.nextH2}</h2>
        <ol className="steps">
          {j.nextItems.map((s, i) => (
            <li key={i}>{s}</li>
          ))}
        </ol>
      </section>
      <section className="block" id="tracks">
        <p className="kicker">{dict[lang].design.tracksKicker}</p>
        <h2>{dict[lang].design.tracksH2}</h2>
        <p className="sub">
          {LIFT_TRACK_OPEN
            ? dict[lang].design.tracksNoteOpen
            : dict[lang].design.tracksNote}
        </p>
        <div className="grid c3">
          <div className="card">
            <h3>{dict[lang].design.trackClaim}</h3>
            <p>{dict[lang].design.trackClaimNote}</p>
            <p style={{ marginTop: 10 }}>
              <span className="badge">{dict[lang].design.trackOpen}</span>{" "}
              <strong>{fill(dict[lang].design.pts, { n: 100 })}</strong>
            </p>
          </div>
          <div className="card">
            <h3>{dict[lang].design.trackLift}</h3>
            <p>{dict[lang].design.trackLiftNote}</p>
            <p style={{ marginTop: 10 }}>
              <span className="badge">
                {LIFT_TRACK_OPEN
                  ? dict[lang].design.trackOpen
                  : dict[lang].design.openingSoon}
              </span>{" "}
              <strong>{fill(dict[lang].design.pts, { n: 75 })}</strong>
            </p>
          </div>
          <div className="card">
            <h3>{dict[lang].design.trackBilingual}</h3>
            <p>{dict[lang].design.trackBilingualNote}</p>
            <p style={{ marginTop: 10 }}>
              <span className="badge">{dict[lang].design.openingSoon}</span>{" "}
              <strong>{fill(dict[lang].design.pts, { n: 50 })}</strong>
            </p>
          </div>
          <div className="card">
            <h3>{dict[lang].design.trackFinding}</h3>
            <p>{dict[lang].design.trackFindingNote}</p>
            <p style={{ marginTop: 10 }}>
              <span className="badge">{dict[lang].design.trackOpen}</span>{" "}
              <strong>{fill(dict[lang].design.pts, { n: 40 })}</strong>
            </p>
          </div>
          <div className="card">
            <h3>{dict[lang].design.trackMachinery}</h3>
            <p>{dict[lang].design.trackMachineryNote}</p>
            <p style={{ marginTop: 10 }}>
              <span className="badge">{dict[lang].design.openingSoon}</span>{" "}
              <strong>{fill(dict[lang].design.pts, { n: 150 })}</strong>
            </p>
          </div>
        </div>
      </section>
      <section className="block discreet">
        <p className="kicker">{t.findingsKicker}</p>
        <h3>{t.findingsH2}</h3>
        <p className="sub">{t.findingsText}</p>
        <p className="sub" style={{ marginBottom: 0 }}>
          <Link href="/report">{t.findingsLink}</Link> ·{" "}
          <Link href="/findings">{t.findingsBoardLink}</Link>
        </p>
      </section>
      <section className="block discreet">
        <p className="kicker">{t.typesKicker}</p>
        <h3>{t.typesH2}</h3>
        <p className="sub">{t.typesSub}</p>
        <div className="grid c2">
          {types.map((x) => (
            <div className="card" key={x.name}>
              <h3>{x.name}</h3>
              <p>{x.detail}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="block" id="api">
        <p className="kicker">{j.apiKicker}</p>
        <h2>{j.apiH2}</h2>
        <p className="sub">{j.apiSub}</p>
        <table>
          <thead>
            <tr>
              <th>{j.apiThAddr}</th>
              <th>{j.apiThWhat}</th>
            </tr>
          </thead>
          <tbody>
            {j.apiRows.map((r, i) => (
              <tr key={i}>
                <td data-label={j.apiThAddr} className="mono-cell">
                  {r.addr.startsWith("http://") ||
                  r.addr.startsWith("https://") ? (
                    <a href={r.addr}>{r.addr}</a>
                  ) : (
                    r.addr
                  )}
                </td>
                <td data-label={j.apiThWhat}>{r.what}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="sub" style={{ marginTop: 24 }}>
          {j.apiNote}
        </p>
        <p className="sub" style={{ marginTop: 12 }}>
          {j.apiStewardA}
          <a href="https://github.com/richardsondx/steward">
            {j.apiStewardLink}
          </a>
          {j.apiStewardB}
        </p>
      </section>
    </div>
  );
}
