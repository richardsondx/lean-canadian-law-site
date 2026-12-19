import { useEffect, useRef } from "react";
import { evidenceRevision, type Task, type Evidence } from "@/lib/regional-tasks";
import { useCivic } from "./Civic";
import SourceIndex from "./SourceIndex";
import credits from "@/data/text-credits.json";

export default function ProvinceSources({ slug, tasks, data, close }: {
  slug: string; tasks: Task[]; data?: Evidence; close: () => void;
}) {
  const { tr } = useCivic();
  const dialog = useRef<HTMLDialogElement>(null);
  const credit = credits[slug as keyof typeof credits];
  useEffect(() => { dialog.current?.showModal(); }, []);
  return <dialog ref={dialog} className="provinceSources" aria-labelledby="sources-title" onClose={close}>
    <button className="sourceButton" onClick={() => dialog.current?.close()}>{tr("Close", "Fermer")} ×</button>
    <h2 id="sources-title">{tr("Sources", "Sources")}</h2>
    {credit && <a href={credit.url}>{tr("Indexing record", "Historique de l’indexation")} ↗</a>}
    {tasks.map(task => {
      const source = task.source;
      if (!source) return null;
      const revision = evidenceRevision(source);
      const code = task.id === "on-esa-20-2" ? "statute/00e41" : source.anchor;
      const receipt = data?.gates?.[task.id]?.accepted[0];
      return <div className="sourceRecord" key={task.id}>
        <strong>{task.title}</strong>
        <div>
          {slug === "ontario" && /^(statute|regulation)\/[a-z0-9]+$/i.test(code) && <>
            <a href={"https://www.ontario.ca/laws/" + code}>English ↗</a>
            <a href={"https://www.ontario.ca/lois/" + code.replace("statute/", "loi/").replace("regulation/", "reglement/")}>Français ↗</a>
          </>}
          <a href={`https://github.com/richardsondx/${source.repo}/blob/${revision}/${source.file}`}>
            {tr("Pinned file", "Fichier de référence")} · {revision.slice(0,7)} ↗
          </a>
          {receipt?.pull && <a href={receipt.pull}>{tr("Submission", "Proposition")} ↗</a>}
          {receipt?.pull && receipt.reviewers?.map(r =>
            <a key={r.id} href={receipt.pull + "#pullrequestreview-" + r.reviewId}>
              {tr("Approval", "Approbation")} · @{r.login} ↗
            </a>)}
        </div>
      </div>;
    })}
    <SourceIndex slug={slug} embedded />
  </dialog>;
}
