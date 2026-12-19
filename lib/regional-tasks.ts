import toronto from "@/data/toronto-pilot.json";
export const tree = toronto.id;
import scopes from "@/data/regional-scopes.json";
import pilots from "@/data/regional-blocks.json";
import board from "@/data/building.json";
export const levels = ["text", "rules", "logic", "meaning"];
export const esa = "on-esa-20-2";
export type Account = { id: number; login: string; avatar: string };
type Review = {
  account: Account;
  name: string;
  layer: string;
  answer?: string;
  digest?: string;
  reviewer?: Account;
  reviewers?: (Account & { reviewId: number; date: string })[];
  pull?: string;
  rules?: number;
};
export type Evidence = {
  publicFeed?: boolean;
  gates?: Record<
    string,
    {
      repo?: string;
      path?: string;
      title?: string;
      accepted: Review[];
      work: Review | null;
      next: string | null;
      blockers: string[];
    }
  >;
  account?: Account | null;
  id: string;
  level: string | null;
  work: null | {
    account?: Account | null;
    name: string;
    status: string;
    sha?: string;
    feedback?: string;
    answer?: string;
  };
  merged: {
    account?: Account | null;
    name: string;
    sha: string;
    layer: string;
    date?: string;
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
  ...[toronto, ...board.tasks].map((p) => ({
    ...p,
    scope: p.scope === "ontario" ? "provincial" : p.scope,
    source: null,
    plan: p,
    slug: p.scope === "ontario" ? p.scope : p.city,
    title: fr ? p.titleFr : p.title,
  })),
];
export type Task = ReturnType<typeof allTasks>[number];
// The ESA evidence file was added after the indexed corpus was pinned.
export function evidenceRevision(source: NonNullable<Task["source"]>) {
  return source.id === esa && source.sha256 === "205f331daf697e361a8bcd09dbf59e11d9d78e607534f48c39afea5ed48e3075"
    ? "d69a23ea02f899251ea47bc66a82e2a173b73604"
    : source.revision;
}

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
  const gate = data?.gates?.[t.id];
  // Source indexing and the independent review required for Rules are separate.
  if (t.source && !i) return "done";
  if (data?.publicFeed || (t.id !== esa && t.id !== tree)) {
    if (gate?.work?.layer === levels[i]) return "claimed";
    if (gate?.accepted[i]) return "done";
    if (gate?.next !== levels[i]) return "waiting";
    return "unclaimed";
  }
  if (t.id === tree && data?.id !== tree) return "waiting";
  if (!i) return "done";
  if (data?.id !== t.id || !data) return "waiting";
  if (data.merged.some((m) => m.layer === levels[i])) return "done";
  if (t.id === tree && !data.work && (!gate || gate.blockers.length))
    return "waiting";
  return data.level === levels[i]
    ? data.work
      ? "claimed"
      : "unclaimed"
    : "waiting";
}
export const taskLink = (t: Task, i = 1, from = "hub") =>
  "/tasks/" + t.id + "/?layer=" + levels[i] + "&from=" + from;

export function writtenRules(tasks: Task[], data?: Evidence) {
  return tasks.reduce(
    (sum, t) =>
      sum +
      ((t.id === esa || t.id === tree) && t.id === data?.id
        ? data.merged.reduce((s, m) => s + m.rules, 0)
        : (data?.gates?.[t.id]?.accepted[1]?.rules ?? 0)),
    0,
  );
}
