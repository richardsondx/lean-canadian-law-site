export const cities = {
  toronto: "ontario",
  ottawa: "ontario",
  vancouver: "british-columbia",
  montreal: "quebec",
  calgary: "alberta",
  edmonton: "alberta",
};
// Only checked task IDs from an independent evidence register can unlock successors.
export function unlocked(task, tasks, checked) {
  if (task.layer === 1) return true;
  const complete = (group) =>
    group.length > 0 && group.every((t) => checked.has(t.id));
  if (!complete(tasks.filter((t) => t.layer === 1))) return false;
  if (task.layer === 2) return true;
  const province = cities[task.city];
  if (
    !province ||
    !complete(tasks.filter((t) => t.layer === 2 && t.scope === province))
  )
    return false;
  if (
    !complete(
      tasks.filter(
        (t) => t.layer === 2 && t.city === task.city && t.scope === "municipal",
      ),
    )
  )
    return false;
  for (let layer = 3; layer < task.layer; layer++)
    if (
      !complete(tasks.filter((t) => t.layer === layer && t.city === task.city))
    )
      return false;
  return true;
}
