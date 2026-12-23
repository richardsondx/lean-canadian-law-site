"use client";
import Link from "next/link";
import { allTasks, levels, taskLink } from "@/lib/regional-tasks";
import { useCivic } from "./Civic";

export default function PriorityWork() {
  const { lang, tr, live } = useCivic();
  const gates = live.regionalGates;
  const tasks = allTasks(lang === "fr");
  const actions = [
    tr("Check the source", "Vérifier la source"),
    tr("Encode the rule", "Encoder la règle"),
    tr("Prove equivalence", "Prouver l’équivalence"),
    tr("Compare the readings", "Comparer les lectures"),
  ];
  return (
    <section className="block discreet">
      <p className="kicker">{tr("Start here", "Commencez ici")}</p>
      <h3>{tr("Choose a municipal or provincial task", "Choisissez une tâche municipale ou provinciale")}</h3>
      <div className="priority-list">
        {["municipal", "provincial"].map(scope => {
          const label = scope === "provincial" ? tr("Provincial", "Provincial") : tr("Municipal", "Municipal");
          const available = tasks.filter(task => {
            if (task.scope !== scope) return false;
            const gate = gates?.[task.id];
            return gate?.next && levels.includes(gate.next) && !gate.work && !gate.blockers.length;
          });
          const task = available[0];
          const index = task ? levels.indexOf(gates![task.id].next!) : -1;
          const hub = "/" + scope + "/";
          const href = task ? taskLink(task, index, scope === "municipal" ? task.slug : "province") : hub;
          return (
            <div className="priority-row" key={scope}>
              <div className="priority-main">
                <p className="priority-kind"><Link href={hub}>{label}</Link> {task && " · " + task.slug.replace(/-/g, " ")}</p>
                <p className="priority-title"><Link href={href}>{task?.title ?? tr("Browse projects", "Explorer les projets")}</Link></p>
                <p className="priority-why">{task ? actions[index] : gates ? tr("No open tasks right now.", "Aucune tâche libre pour le moment.") : tr("Check the project page for availability.", "Consultez la page du projet pour voir les disponibilités.")}</p>
              </div>
              <Link className="btn" href={href}>{task ? tr("Open task", "Voir la tâche") : tr("View projects", "Voir les projets")} →</Link>
            </div>
          );
        })}
      </div>
    </section>
  );
}
