"use client";
import type { Block } from "@/lib/claims";
import { blocks } from "@/lib/data";
import { textLanding, rulesBlocker } from "@/lib/federal-gates";
import { blockTitle, actLabel } from "@/lib/i18n";
import { useCivic } from "../Civic";
import { TextCredit } from "../TaskCredit";

export default function TextTaskView({id,registryBlock}:{id:string;registryBlock?:Block}) {
  const {live,lang,tr}=useCivic();
  const current=live.blocks.find(x=>x.id===id);
  const source=registryBlock ?? blocks.find(x=>x.id===id);
  const b=current ?? source;
  if (!b) return null;
  const date=textLanding(b.act);
  const chapter=b.act.match(/\(([^()]+)\)$/)?.[1];
  const dependency=rulesBlocker(b,live.blocks,live.claimsByBlock);
  const law="https://laws-lois.justice.gc.ca/";
  return <div className="wrap blockPage taskPage">
    <header className="blockHero">
      <div>
        <p className="blockCrumb"><a href="/#layer1">← {tr("Layer 1 · Text","Niveau 1 · Texte")}</a> / {actLabel(b.act,lang)}</p>
        <h1>{blockTitle(id,b.title,lang)}</h1>
        <p className="blockScope">{b.scope || source?.scope}</p>
        {chapter && <div className="blockLinks">
          <a href={law+"eng/acts/"+chapter+"/"}>English ↗</a>{" · "}
          <a href={law+"fra/lois/"+chapter+"/"}>Français ↗</a>
        </div>}
      </div>
      <aside>
        <div>{tr("Text","Texte")}<strong>{date ? tr("Indexed","Indexé") : tr("Pending","En attente")}</strong></div>
        {date && <><div>{tr("Indexed on","Date d’indexation")}<strong>{date}</strong></div>
        <div><TextCredit slug="federal" link /></div></>}
      </aside>
    </header>
    <section className="agentStart">
      <div>
        <h2>{tr("Layer 2 · Rules","Niveau 2 · Règles")}</h2>
        <p>{dependency ? tr("Check the remaining prerequisite before claiming Rules.","Vérifiez le prérequis restant avant de réserver les règles.") : tr("See the rules, contributors and checks for this block.","Consultez les règles, les contributions et les vérifications du bloc.")}</p>
      </div>
      <a className="btn" href={"/b/"+id+"/"}>{tr("View task","Voir la tâche")} →</a>
    </section>
  </div>;
}
