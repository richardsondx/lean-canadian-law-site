"use client";
import {
  allTasks,
  levels,
  taskLink,
  type Evidence,
  type Task,
  esa,
  tree,
} from "@/lib/regional-tasks";
import { useCivic } from "./Civic";

// Follow the actual prerequisites, including shared ones outside this jurisdiction.
function choose(tasks: Task[], data: Evidence, fr: boolean) {
  const catalogue = new Map(allTasks(fr).map((t) => [t.id, t]));
  const seen = new Set<string>();
  const choices: { task: Task; index: number; held: boolean }[] = [];
  function visit(task: Task) {
    if (seen.has(task.id)) return;
    seen.add(task.id);
    const gate = data.gates?.[task.id];
    if (gate?.blockers.length) {
      for (const id of gate.blockers) {
        const dep = catalogue.get(id);
        if (dep) visit(dep);
      }
      return;
    }
    const pilot =
      !data.publicFeed &&
      (task.id === esa || task.id === tree) &&
      data.id === task.id;
    const next = pilot ? data.level : gate?.next;
    if (!next || !levels.includes(next)) return;
    if (task.plan?.holder && task.plan.holder === data.account?.login) return;
    choices.push({
      task,
      index: levels.indexOf(next),
      held: !!(pilot ? data.work : gate?.work),
    });
  }
  tasks.forEach(visit);
  // Prefer shared foundations, then finish the most advanced available block.
  const order = (t: Task) => t.plan?.layer ?? 1;
  return choices.sort(
    (a, b) =>
      Number(a.held) - Number(b.held) ||
      order(a.task) - order(b.task) ||
      b.index - a.index ||
      Number(b.task.id === "nbc-part3-fire-protection") -
        Number(a.task.id === "nbc-part3-fire-protection"),
  )[0];
}

export default function NextPriority({
  tasks,
  data,
  from,
  current,
}: {
  tasks: Task[];
  data?: Evidence;
  from: string;
  current?: number;
}) {
  const { lang, tr } = useCivic();
  if (!data?.gates) return null;
  const pick = choose(tasks, data, lang === "fr");
  const detail = current !== undefined;
  if (
    !pick ||
    (detail && pick.task.id === tasks[0].id && pick.index === current)
  )
    return null;
  const { task, index, held } = pick;
  const names = [
    tr("Text", "Texte"),
    tr("Rules", "Règles"),
    tr("Logic", "Logique"),
    tr("Meaning", "Sens"),
  ];
  const prerequisite = detail && (task.id !== tasks[0].id || index < current);
  const label = prerequisite
    ? tr("Prerequisite", "Prérequis")
    : tr("Next priority", "Prochaine priorité");
  const next = [
    tr("Review the source", "Vérifier la source"),
    tr("Encode the rules", "Encoder les règles"),
    tr("Verify the logic", "Vérifier la logique"),
    tr("Check the meaning", "Vérifier le sens"),
  ][index];
  return (
    <section className="priorityTask">
      <p className="kicker">
        {label} ·{" "}
        {task.source && !index
          ? tr("Source review", "Vérification de la source")
          : names[index]}
      </p>
      <a className="pathFocus" href={taskLink(task, index, from)}>
        <strong>
          {task.scope === "base" &&
            tr("National Building Code · ", "Code national du bâtiment · ")}
          {task.title}
        </strong>
        <span>
          {held ? tr("View claimed task", "Voir la tâche réservée") : next} →
        </span>
      </a>
      {!held && index < 3 && (
        <p>
          {tr("Approval unlocks", "La validation débloque")} {names[index + 1]}{" "}
          {tr("for this block.", "pour ce bloc.")}
        </p>
      )}
    </section>
  );
}
