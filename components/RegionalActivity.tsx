"use client";
import credits from "@/data/text-credits.json";
import { levels, type Evidence, type Task } from "@/lib/regional-tasks";
import BlockActivity, { type ActivityEvent } from "./BlockActivity";
import { useCivic } from "./Civic";
import HolderLink from "./HolderLink";

export default function RegionalActivity({ task, data, names }: {
  task: Task; data?: Evidence; names: string[];
}) {
  const { tr, live } = useCivic();
  const gate = data?.gates?.[task.id];
  const events: ActivityEvent[] = [];
  const people = new Map<string, Set<string>>();
  function record(key: string, label: string, body: ActivityEvent["body"], login?: string | null, date?: string) {
    if (login) {
      if (!people.has(login)) people.set(login, new Set());
      people.get(login)!.add(label);
    }
    events.push({ key, label: date ? undefined : label, date: date || "", order: events.length,
      github: login || null, body: <>{login && <strong>@{login} · </strong>}{body}</> });
  }

  const credit = credits[(task.source ? task.slug : task.id) as keyof typeof credits];
  const receipt = gate?.accepted.find(a => a.layer === "text");
  if (credit && (!("digest" in credit) || !receipt || receipt.digest === credit.digest)) {
    const role = credit.role === "claimant" ? tr("Index claim", "Réservation de l’index")
      : credit.role === "publisher" ? tr("Source publication", "Publication de la source")
      : tr("Text indexing", "Indexation du texte");
    record("credit", role, <a href={credit.url}>{role} ↗</a>, credit.login);
  }
  if (task.plan && task.plan.state !== "pilot") {
    const plan = task.plan;
    record("plan", tr("Original draft", "Ébauche initiale"), <>
      <a href="https://github.com/richardsondx/lean-canadian-law-site/blob/f38f5c4fbdaccfca7228c7c7cb7a741388338166/data/building.json">
        {tr("Task board", "Tableau des tâches")} ↗
      </a>{" · "}
      {plan.state === "claimed" ? tr("Marked claimed", "Indiquée comme réservée")
        : plan.state === "done" ? tr("Marked done", "Indiquée comme terminée")
        : plan.state === "inherited" ? tr("Inherited", "Héritée") : tr("Unclaimed", "Libre")}
      {plan.state === "claimed" && !plan.holder && tr(" · No name recorded", " · Aucun nom consigné")}
    </>, plan.holder);
  }
  for (const layer of levels) {
    const review = gate?.accepted.find(a => a.layer === layer);
    const merge = data?.id === task.id && data.merged.find(m => m.layer === layer);
    const title = names[levels.indexOf(layer)];
    if (merge) {
      record(layer, title, title + tr(" merged locally", " intégré localement"), merge.name, merge.date);
    } else if (review) {
      record(layer, title, title + tr(" accepted", " accepté"), review.name);
      for (const person of review.reviewers ?? (review.reviewer ? [review.reviewer] : [])) {
        record(layer + "-review-" + person.id, tr("Reviewer", "Révision"), title, person.login);
      }
    }
  }
  const active = gate?.work || (data?.id === task.id && data.work && data.level ? {name:data.work.name, layer:data.level} : null);
  if (active && !live.claimHistory[task.id]?.some(c => !c.closed)) {
    record("work", tr("Current claim", "Réservation actuelle"), names[levels.indexOf(active.layer)], active.name);
  } else if (!active && gate?.next && !gate.blockers.length) {
    record("next", tr("Now", "Maintenant"), names[levels.indexOf(gate.next)] + tr(" review open", " · Révision ouverte"));
  }
  for (const claim of live.claimHistory[task.id] ?? [])
    if (!people.has(claim.claimant)) people.set(claim.claimant, new Set([tr("Claimant", "Réservation")]));
  for (const judge of live.judgingHistory[task.id] ?? [])
    if (judge.judge && !people.has(judge.judge)) people.set(judge.judge, new Set([tr("Judge", "Évaluation")]));

  return (
    <div className="blockPeople">
      <section>
        <h2>{tr("Contributors", "Contributeurs")}</h2>
        {!people.size && <p className="sub">{tr("No contributor recorded yet.", "Aucun contributeur enregistré.")}</p>}
        {[...people].map(([login, roles]) => (
          <div className="personLine" key={login}>
            <HolderLink holder={login} avatar /><small>{[...roles].join(" · ")}</small>
          </div>
        ))}
      </section>
      <BlockActivity id={task.id} heading={tr("Activity", "Activité")} extra={events} />
    </div>
  );
}
