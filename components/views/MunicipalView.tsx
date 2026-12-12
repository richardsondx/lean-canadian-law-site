"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import CopyBox from "@/components/CopyBox";
import { useLanguage } from "@/components/LanguageProvider";
import { municipal, muniCities, muniTasks, muniLayers, muniLayer, muniTaskLocked, municipalTotals, siteConfig, holderUsername, profileExists } from "@/lib/data";
import type { MuniCity, MuniLayer, MuniTask } from "@/lib/data";
import { dict, fill } from "@/lib/i18n";

function scopeLine(t: MuniTask, s: (typeof dict)["en"]["municipal"]): string | null {
  const parts: string[] = [];
  if (t.articles !== null) parts.push(fill(s.scopeArticles, { n: t.articles }));
  if (t.tables !== null) parts.push(fill(s.scopeTables, { n: t.tables }));
  return parts.length ? parts.join(" · ") : null;
}

// A recorded holder, shown the federal way: the GitHub avatar beside the
// name. The name links to the contributor profile when one exists on this
// site, and to the GitHub profile when it does not. Only a real GitHub
// username renders; anything else stays plain text.
function holderDisplay(holder: string, inTile: boolean) {
  const u = holderUsername(holder);
  if (!u) return <>@{holder}</>;
  const img = (
    // eslint-disable-next-line @next/next/no-img-element
    <img className="avatar" src={`https://github.com/${u}.png?size=64`} alt={`@${u}`} width={34} height={34} loading="lazy" />
  );
  const stop = inTile ? { onClick: (e: React.MouseEvent) => e.stopPropagation() } : {};
  const name = profileExists(u)
    ? <Link href={`/a/${u}`} {...stop}>@{u}</Link>
    : <a href={`https://github.com/${u}`} target="_blank" rel="noreferrer" {...stop}>@{u}</a>;
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
      {img}
      {name}
    </span>
  );
}

function stateClass(state: string): string {
  if (state === "done") return "done";
  if (state === "claimed") return "progress";
  return "";
}

function layerPillClass(status: string): string {
  if (status === "open") return "done";
  if (status === "next") return "progress";
  return "";
}

function cellBar(city: MuniCity, areaId: string) {
  const cell = city.cells[areaId];
  if (!cell || cell.total === null || cell.done === null || cell.total === 0) return null;
  const donePct = (cell.done / cell.total) * 100;
  const restPct = 100 - donePct;
  return (
    <span className="mini-segbar" aria-hidden="true">
      <span className="seg seg-done" style={{ width: `${donePct}%` }} />
      {cell.state === "claimed" && <span className="seg seg-claimed" style={{ width: `${restPct}%` }} />}
      {cell.state === "untouched" && <span className="seg seg-open" style={{ width: `${restPct}%` }} />}
    </span>
  );
}

export default function MunicipalView() {
  const { lang } = useLanguage();
  const t = dict[lang].municipal;
  const [selected, setSelected] = useState<string | null>(null);

  useEffect(() => {
    const id = window.location.hash.replace("#", "");
    if (id && muniTasks.some(x => x.id === id)) setSelected(id);
  }, []);

  function pick(id: string) {
    setSelected(id);
    window.history.replaceState(null, "", `#${id}`);
  }

  const nbc = muniCities.find(c => c.slug === "nbc");
  const p9 = nbc?.cells["nbc9"];
  const p3 = nbc?.cells["nbc3"];
  const tot = municipalTotals;
  const segW = (n: number) => `${tot.counted ? (n / tot.counted) * 100 : 0}%`;
  const selectedTask = selected ? muniTasks.find(x => x.id === selected) ?? null : null;

  function layerName(layer: MuniLayer): string { return lang === "fr" ? layer.nameFr : layer.name; }
  function layerCovers(layer: MuniLayer): string { return lang === "fr" ? layer.coversFr : layer.covers; }
  function layerUnlock(layer: MuniLayer): string { return lang === "fr" ? layer.unlockFr : layer.unlock; }
  function layerOpensWhen(layer: MuniLayer): string {
    return (lang === "fr" ? layer.opensWhenFr : layer.opensWhen) ?? layerUnlock(layer);
  }

  function renderTile(task: MuniTask) {
    const scope = scopeLine(task, t);
    const locked = muniTaskLocked(task);
    return (
      <button type="button" key={task.id} onClick={() => pick(task.id)}
        className={`mtile mtile-${task.state}${selected === task.id ? " mtile-selected" : ""}`}
        aria-pressed={selected === task.id}>
        <span className="btile-name">{task.title}</span>
        <span className="btile-meta">
          {locked
            ? <span className="status">{t.layerStatus.soon}</span>
            : <span className={`status ${stateClass(task.state)}`}>{t.taskState[task.state] ?? task.state}</span>}
          {task.state === "done" && task.rules !== null && <span className="btile-count">{fill(t.rulesLine, { n: task.rules })}</span>}
        </span>
        <span className="btile-ready"><span className="badge">{fill(t.layerTag, { n: task.layer })}</span></span>
        {task.state === "done" && <span className="btile-ready">{t.readyDone} {task.diagnostics ?? ""}</span>}
        {task.state === "inherited" && task.reference && <span className="btile-ready">{fill(t.inheritedLine, { ref: task.reference })}</span>}
        {(task.state === "claimed" || task.state === "untouched") && scope && <span className="btile-ready">{scope}</span>}
        {task.state === "untouched" && <span className="btile-ready"><span className="badge">{task.relation}</span></span>}
        {task.state === "claimed" && task.holder && <span className="btile-ready">{t.heldBy} {holderDisplay(task.holder, true)}</span>}
        {task.state === "done" && task.holder && <span className="btile-ready">{holderDisplay(task.holder, true)}</span>}
      </button>
    );
  }

  function detailPanel() {
    if (!selectedTask) return null;
    const task = selectedTask;
    const scope = scopeLine(task, t);
    const locked = muniTaskLocked(task);
    const layer = muniLayer(task.layer);
    return (
      <div className="card muni-detail" id={task.id}>
        <div className="finding-head">
          <h3>{task.title}</h3>
          {locked
            ? <span className="status">{t.layerStatus.soon}</span>
            : <span className={`status ${stateClass(task.state)}`}>{t.taskState[task.state] ?? task.state}</span>}
        </div>
        <p style={{ marginTop: 10 }}><span className="badge">{task.relation}</span>{" "}<span className="badge">{fill(t.layerTag, { n: task.layer })}</span></p>
        <p style={{ marginTop: 12 }}><span className="finding-label">{t.detailBrief}: </span>{task.brief}</p>
        <p><span className="finding-label">{t.detailSource}: </span>{task.sourceDoc}</p>
        <p><span className="finding-label">{t.detailRepo}: </span>richardsondx/{task.repo}</p>
        <p><span className="finding-label">{t.detailScope}: </span>{scope ?? t.scopeUnknown}</p>
        {task.holder && <p><span className="finding-label">{t.heldBy}: </span>{holderDisplay(task.holder, false)}</p>}
        {locked && layer ? (<>
          <p className="muni-locked-note">{fill(t.lockedNote, { n: task.layer, cond: layerOpensWhen(layer) })}</p>
          <p><a href="#layer-1">{t.seeLayer1}</a></p>
        </>) : (
          <CopyBox label={t.copyPromptLabel} text={`Read ${siteConfig.domain}/municipal.txt and claim task ${task.id}. Follow it.`} />
        )}
      </div>
    );
  }

  function renderGroups(tasks: MuniTask[]) {
    const groups = tasks.map(x => x.group).filter((g, i, arr) => arr.indexOf(g) === i)
      .map(g => ({ group: g, items: tasks.filter(x => x.group === g) }));
    return groups.map(g => {
      const gDone = g.items.filter(x => x.state === "done").length;
      const gTaken = g.items.filter(x => x.state === "claimed").length;
      const gOpen = g.items.filter(x => x.state === "untouched").length;
      return (
        <div className="act-group" key={g.group}>
          <div className="act-head">
            <h4>{g.group}</h4>
            <p className="act-progress">{fill(t.pieces, { n: g.items.length })} · {fill(t.piecesDone, { n: gDone })} · {fill(t.piecesTaken, { n: gTaken })} · {fill(t.piecesOpen, { n: gOpen })}</p>
          </div>
          <div className="muni-task-grid">
            {g.items.map(task => renderTile(task))}
          </div>
        </div>
      );
    });
  }

  return (<div className="wrap">
    <div className="hero">
      <p className="eyebrow">{fill(t.eyebrow, { sponsor: municipal.sponsor })}</p>
      <h1>{t.h1}</h1>
      <p className="lead">{t.lead}</p>
      <div className="cta-row">
        <a className="btn red" href="#layer-1">{t.ctaTasks}</a>
        <a className="btn secondary" href="#how-claiming">{t.ctaHow}</a>
      </div>
    </div>

    <div className="card progress-card">
      <div className="progress-head">
        <p className="progress-title">{t.shapeTitle}</p>
      </div>
      <p style={{ marginTop: 10 }}>{fill(t.shapeSub, { p9done: p9?.done ?? 0, p9total: p9?.total ?? 0, p3done: p3?.done ?? 0, p3total: p3?.total ?? 0 })}</p>
      <div className="segbar" role="img" aria-label={t.shapeTitle}>
        <span className="seg seg-done" style={{ width: segW(tot.done) }} />
        <span className="seg seg-claimed" style={{ width: segW(tot.claimed) }} />
        <span className="seg seg-open" style={{ width: segW(tot.untouched) }} />
      </div>
      <div className="legend">
        <span><i className="sw sw-done" />{fill(t.legendDone, { n: tot.done })}</span>
        <span><i className="sw sw-claimed" />{fill(t.legendClaimed, { n: tot.claimed })}</span>
        <span><i className="sw sw-inherited" />{fill(t.legendInherited, { n: tot.inheritedCells })}</span>
        <span><i className="sw sw-open" />{fill(t.legendOpen, { n: tot.untouched })}</span>
      </div>
    </div>

    <section className="block">
      <p className="kicker">{t.layersKicker}</p>
      <h2>{t.layersH2}</h2>
      <p className="sub">{t.layersSub}</p>
      <div className="muni-layer-grid">
        {muniLayers.map(layer => (
          <a key={layer.n} className={`card muni-layer-card${layer.status === "open" ? " muni-layer-open" : ""}`} href={`#layer-${layer.n}`}>
            <div className="finding-head">
              <h3>{fill(t.layerTag, { n: layer.n })}: {layerName(layer)}</h3>
              <span className={`status ${layerPillClass(layer.status)}`}>{t.layerStatus[layer.status] ?? layer.status}</span>
            </div>
            <p style={{ marginTop: 10 }}>{layerCovers(layer)}</p>
            <p className="muni-layer-unlock">{layerUnlock(layer)}</p>
          </a>
        ))}
      </div>
    </section>

    <section className="block">
      <p className="kicker">{t.matrixKicker}</p>
      <h2>{t.matrixH2}</h2>
      <p className="sub">{t.matrixSub}</p>
      <div className="muni-matrix">
        {muniCities.map(city => (
          <div key={city.slug} className="card muni-city-card">
            <h3>{city.name}</h3>
            <p className="muni-city-meta">{city.province} · {t.baseCodeLabel}: {city.baseCode}</p>
            <p className="muni-city-meta">{t.repoLabel}: richardsondx/{city.repo}</p>
            <div className="muni-cells">
              {municipal.codeAreas.map(area => {
                const cell = city.cells[area.id];
                if (!cell) return null;
                const linked = muniTasks.some(x => x.city === city.slug && x.layer === area.layer);
                const inner = (<>
                    <span className="muni-cell-label">{area.label}</span>
                    <span className="muni-cell-value">
                      {cell.total !== null && cell.done !== null ? `${cell.done}/${cell.total}` : t.stateWord[cell.state] ?? cell.state}
                      {cell.state === "inherited" && cell.note ? ` (${cell.note})` : ""}
                    </span>
                    {cell.total !== null ? cellBar(city, area.id) : null}
                    {cell.state !== "inherited" && cell.note && cell.total === null ? <span className="muni-cell-note">{cell.note}</span> : null}
                    {(() => {
                      if (area.layer <= 1) return null;
                      const layer = muniLayer(area.layer);
                      if (!layer) return null;
                      if (cell.state === "untouched" || cell.state === "not-started")
                        return <span className="muni-cell-note">{fill(t.layerTag, { n: area.layer })} · {t.layerStatus[layer.status] ?? layer.status}</span>;
                      if (cell.state === "claimed")
                        return <span className="muni-cell-note">{fill(t.layerTag, { n: area.layer })}</span>;
                      return null;
                    })()}
                </>);
                return linked ? (
                  <a className={`muni-cell muni-cell-${cell.state} muni-cell-link`} key={area.id}
                    href={`#layer-${area.layer}-${city.slug}`} aria-label={`${city.name}: ${area.label}`}>{inner}</a>
                ) : (
                  <div className={`muni-cell muni-cell-${cell.state}`} key={area.id}>{inner}</div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
      <p className="sub" style={{ marginTop: 18 }}>{t.repoNote}</p>
    </section>

    <section className="block" id="how-claiming">
      <p className="kicker">{t.howKicker}</p>
      <h2>{t.howH2}</h2>
      <ol className="steps">
        {t.howSteps.map((s, i) => <li key={i}>{s}</li>)}
      </ol>
    </section>

    <section className="block" id="tasks">
      <p className="kicker">{t.tasksKicker}</p>
      <p className="sub">{t.selectHint}</p>
      {muniLayers.map(layer => {
        const layerTasks = muniTasks.filter(x => x.layer === layer.n);
        if (!layerTasks.length) return null;
        const cities = muniCities.filter(c => layerTasks.some(x => x.city === c.slug));
        return (
          <div className="muni-layer-tasks" id={`layer-${layer.n}`} key={layer.n}>
            <div className="muni-layer-head">
              <div className="finding-head">
                <h2 className="muni-layer-h2">{fill(t.layerTag, { n: layer.n })}: {layerName(layer)}</h2>
                <span className={`status ${layerPillClass(layer.status)}`}>{t.layerStatus[layer.status] ?? layer.status}</span>
              </div>
              <p className="muni-layer-unlock">{layerUnlock(layer)}</p>
              {layer.n === 1 && (
                <p className="sub" style={{ marginBottom: 0 }}>{fill(t.startHereLine, { p9done: p9?.done ?? 0, p9total: p9?.total ?? 0, p3done: p3?.done ?? 0, p3total: p3?.total ?? 0 })}</p>
              )}
            </div>
            {cities.map(city => (
              <div className="muni-layer-city" id={`layer-${layer.n}-${city.slug}`} key={city.slug}>
                <h3 className="muni-city-sub">{city.name} <span className="muni-city-prov">{city.province}</span></h3>
                {renderGroups(layerTasks.filter(x => x.city === city.slug))}
              </div>
            ))}
            {selectedTask && selectedTask.layer === layer.n ? detailPanel() : null}
          </div>
        );
      })}
    </section>

    <section className="block">
      <p className="kicker">{t.growsKicker}</p>
      <h2>{t.growsH2}</h2>
      <ul className="plain">
        {t.growsBullets.map((b, i) => <li key={i}>{b}</li>)}
      </ul>
    </section>

    <section className="block">
      <p className="kicker">{t.trustKicker}</p>
      <h2>{t.trustH2}</h2>
      <ul className="plain">
        {t.trustBullets.map((b, i) => <li key={i}>{b}</li>)}
      </ul>
      <p className="sub" style={{ marginTop: 24 }}><Link href="/contribute">{dict[lang].home.gapCta}</Link></p>
    </section>
  </div>);
}
