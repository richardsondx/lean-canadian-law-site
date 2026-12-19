"use client";
import CompletedLayer from "@/components/CompletedLayer";
import { layerHistory } from "@/lib/completion";
import { useCivic } from "./Civic";
import { TextCredit } from "./TaskCredit";
import { blockTitle, dict } from "@/lib/i18n";
import LayerTip from "./LayerTip";

export default function FederalText() {
  const { live, tr, fmt, groups, lang } = useCivic();
  const records = layerHistory(live);
  const indexed = new Set(
    records.filter((r) => r.current[0]).map((r) => r.block.id),
  );

  return (
    <section id="layer1" className="federalText">
      <h3 className="layer-label layer-label-row">
        <span>{tr("Layer 1 · Text", "Niveau 1 · Texte")}</span>
        <LayerTip layer={1} />
      </h3>
      <CompletedLayer title={tr("Federal Acts and regulations", "Lois et règlements fédéraux")} done={indexed.size} total={records.length} credit={<TextCredit slug="federal" facesOnly />}>
      <div className="card map-panel text-panel">
        <div className="rulesHeading">
          <h3>
            {tr("Federal Acts and regulations", "Lois et règlements fédéraux")}
          </h3>
          <a className="btn" href="/statutes/">
            {tr("Browse statutes", "Consulter les lois")} →
          </a>
        </div>
        <p className="rules-intro">
          {fmt(live.counts.sections)}{" "}
          {tr(
            "section entries indexed across English and French sources.",
            "articles indexés dans les sources françaises et anglaises.",
          )}
        </p>
        <div className="segbar" aria-hidden="true">
          <span
            className="seg seg-done"
            style={{
              width: (100 * indexed.size) / Math.max(1, records.length) + "%",
            }}
          />
        </div>
        <div className="legend">
          <span>
            <i className="sw sw-done" />
            {indexed.size}/{records.length}{" "}
            {tr("blocks indexed", "blocs indexés")}
          </span>
          <TextCredit slug="federal" link facesOnly />
        </div>
        {groups.map(g => {
          const n = g.items.filter(b => indexed.has(b.id)).length;
          return (
            <details className="act-group" key={g.act}>
              <summary className="act-bar">
                <span className="act-bar-name">{g.title}</span>
                <span className={"status " + (n === g.items.length ? "done" : "progress")}>
                  {n === g.items.length ? tr("Complete", "Terminé") : tr("In progress", "En cours")}
                </span>
                <span className="act-progress">{n}/{g.items.length} {tr("blocks indexed", "blocs indexés")}</span>
                {n > 0 && <TextCredit slug="federal" facesOnly />}
                <span className="act-bar-action">
                  <span className="showText">{dict[lang].design.showBlocks}</span>
                  <span className="hideText">{dict[lang].design.hideBlocks}</span>
                  <span aria-hidden="true" className="done-chevron">▾</span>
                </span>
              </summary>
              <div className="bt-grid">
                {g.items.map(b => {
                  const done = indexed.has(b.id);
                  return (
                    <a className={"btile " + (done ? "btile-done" : "btile-locked")} key={b.id} href={"/b/"+b.id+"/text/"}>
                      <span className="btile-name">{blockTitle(b.id,b.title,lang)}</span>
                      <span className="btile-meta">
                        <span className={"status " + (done ? "done" : "")}>{done ? tr("Done","Terminé") : tr("Pending","En attente")}</span>
                        <span className="btile-count">EN · FR</span>
                      </span>
                      {done && <TextCredit slug="federal" />}
                      <span className="cardTarget">{tr("View task","Voir la tâche")} →</span>
                    </a>
                  );
                })}
              </div>
            </details>
          );
        })}
      </div>
      </CompletedLayer>
    </section>
  );
}
