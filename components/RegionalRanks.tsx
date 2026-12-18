"use client";
import type { RankedPerson } from "@/lib/site-data";
import { esa, tree, type Evidence } from "@/lib/regional-tasks";

export const scopes = [
  "overall",
  "federal",
  "provincial",
  "municipal",
] as const;
export type Scope = (typeof scopes)[number];
type Award = Evidence["merged"][number] & { id: string };
export type Rank = RankedPerson & { local?: Award[] };

// Federal identifies contributors by login. Only host-bound review receipts can add points.
export function rankings(
  scope: Scope,
  federal: RankedPerson[],
  province?: Evidence,
  city?: Evidence,
): Rank[] {
  if (scope === "federal") return federal;
  const totals = new Map<string, Rank>();
  if (scope === "overall")
    for (const person of federal)
      totals.set(person.github.toLowerCase(), { ...person });
  const seen = new Set<string>();
  for (const pilot of [province, city]) {
    if (
      !pilot ||
      (scope !== "overall" && pilot.id !== (scope === "municipal" ? tree : esa))
    )
      continue;
    for (const m of pilot.merged) {
      const account = m.account;
      if (!account || account.login !== m.name) continue;
      const login = account.login.toLowerCase();
      const key = pilot.id + ":" + m.sha;
      if (seen.has(key)) continue;
      seen.add(key);
      const row: Rank = totals.get(login) ?? {
        github: m.name,
        avatar: account.avatar,
        checked: 0,
        judge: 0,
        written: 0,
        rules: 0,
        points: 0,
        last: null,
        landed: false,
        local: [],
      };
      const uid = row.avatar.match(
        /avatars\.githubusercontent\.com\/u\/(\d+)/,
      )?.[1];
      if (uid && Number(uid) !== account.id) continue;
      row.avatar = account.avatar;
      row.local ??= [];
      row.local.push({ ...m, id: pilot.id });
      row.written += Number(m.layer === "rules");
      row.rules += m.rules;
      row.points += m.points;
      row.landed = row.points > 0;
      if (m.date && (!row.last || m.date > row.last)) row.last = m.date;
      totals.set(login, row);
    }
  }
  return [...totals.values()].sort(
    (a, b) =>
      b.points - a.points ||
      b.checked + b.judge - a.checked - a.judge ||
      b.rules - a.rules ||
      a.github.localeCompare(b.github),
  );
}
