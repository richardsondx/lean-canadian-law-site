import scopes from "@/data/regional-scopes.json";
import pilots from "@/data/regional-blocks.json";
import board from "@/data/building.json";
export const levels = ["text", "rules", "logic", "meaning"];
export const esa = "on-esa-20-2";
export type Evidence = {
  level: string | null;
  work: null | {
    name: string;
    status: string;
    sha?: string;
    feedback?: string;
    answer?: string;
  };
  merged: {
    name: string;
    sha: string;
    layer: string;
    points: number;
    rules: number;
  }[];
};
export const allTasks = (fr: boolean) => [
  ...[...pilots, ...scopes]
    .sort(
      (a, b) =>
        pilots.findIndex((p) => p.slug === a.slug) -
        pilots.findIndex((p) => p.slug === b.slug),
    )
    .map((p) => ({
      ...p,
      source: p,
      plan: null,
      scope: "provincial",
      title:
        fr && p.id === esa
          ? "Loi de 2000 sur les normes d’emploi · par. 20 (2)"
          : p.title,
    })),
  ...board.tasks.map((p) => ({
    ...p,
    scope: p.scope === "ontario" ? "provincial" : p.scope,
    source: null,
    plan: p,
    slug: p.scope === "ontario" ? p.scope : p.city,
    title: fr ? p.titleFr : p.title,
  })),
];
export type Task = ReturnType<typeof allTasks>[number];
export const blocks = (fr: boolean, scope: string, province?: string) =>
  allTasks(fr).filter(
    (t) =>
      t.scope === scope &&
      !(scope === "provincial" && t.plan) &&
      (!province || province === t.slug),
  );
export function status(
  t: Task,
  i: number,
  data?: Evidence,
): "done" | "claimed" | "unclaimed" | "waiting" {
  if (t.plan) return "waiting";
  if (!i) return "done";
  if (t.id !== esa || !data) return "waiting";
  if (data.merged.some((m) => m.layer === levels[i])) return "done";
  return data.level === levels[i]
    ? data.work
      ? "claimed"
      : "unclaimed"
    : "waiting";
}
export const taskLink = (t: Task, i = 1, from = "hub") =>
  "/tasks/" + t.id + "/?layer=" + levels[i] + "&from=" + from;
