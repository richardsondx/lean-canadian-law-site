"use client";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { FederalWheel, useCivic } from "@/components/Civic";
import AvatarFaces from "@/components/AvatarFaces";
import { holderUsername, type CommitUpdate } from "@/lib/data";
import { blockTitle } from "@/lib/i18n";

export default function ActivityPage() {
  return (
    <Suspense>
      <Daily />
    </Suspense>
  );
}
function Daily() {
  const { live, tr, lang, fmt } = useCivic();
  const days = live.activity.days;
  const date = useSearchParams().get("date") || days.at(-1)?.date;
  const day = days.find((d) => d.date === date);
  const [archive, save] = useState<Record<string, CommitUpdate[]> | null>(null);
  useEffect(() => {
    if (!day?.updates && !archive)
      fetch("/commits.json")
        .then((r) => r.json())
        .then(save)
        .catch(() => save({}));
  }, [day, archive]);
  const format = (d: string, long = false) =>
    new Date(d + "T12:00Z").toLocaleDateString(lang + "-CA", {
      timeZone: "UTC",
      day: "numeric",
      month: long ? "long" : "short",
      ...(long ? { weekday: "long", year: "numeric" } : {}),
    });
  const blocks = live.blocks.filter(
    (b) =>
      b.status === "done" &&
      (
        b.landedOn ||
        live.claimHistory[b.id]?.find(
          (c) => c.state === "completed" && c.closed,
        )?.closed
      )?.slice(0, 10) === date,
  );
  const acts = new Set(blocks.map((b) => b.act)).size;
  const completed = live.blocks.filter((b) => b.status === "done").length;
  const reviews = live.blocks.flatMap((b) =>
    (live.judgingHistory[b.id] ?? [])
      .filter((v) => v.date?.slice(0, 10) === date)
      .map((v) => ({ b, v })),
  );
  const repo = "https://github.com/richardsondx/lean-canadian-law";
  const events = [
    ...blocks.map((b) => ({
      b,
      login: holderUsername(b.holder),
      kind: tr("Completed", "Terminé"),
      url: "/b/" + b.id,
    })),
    ...reviews.map(({ b, v }) => ({
      b,
      login: v.judge,
      kind:
        v.kind === "second-reading"
          ? tr("Second reading", "Deuxième lecture")
          : tr("Cross-family review", "Examen interfamilles"),
      url: v.pr ? repo + "/pull/" + v.pr : "/b/" + b.id,
    })),
  ];
  const people = Array.from(
    new Set(events.map((e) => e.login).filter((x): x is string => !!x)),
  ).map(face);
  return (
    <div className="wrap journal">
      <Link href="/#day-by-day">
        ← {tr("Federal repository", "Dépôt fédéral")}
      </Link>
      <nav>
        {days.map((d) => (
          <Link
            key={d.date}
            aria-current={date === d.date ? "date" : undefined}
            href={"/activity/?date=" + d.date}
          >
            {format(d.date)}
          </Link>
        ))}
      </nav>
      {day && date ? (
        <>
          <h1>{format(date, true)}</h1>
          <div className="dailyGrid">
            <section>
              <div className="dailyStats">
                {[
                  [blocks.length, tr("Blocks completed", "Blocs terminés")],
                  [reviews.length, tr("Reviews", "Examens")],
                  [day.commits, "Commits"],
                ].map(([n, label]) => (
                  <div key={label}>
                    <h2>{fmt(+n)}</h2>
                    {label}
                  </div>
                ))}
              </div>
              <p className="kicker">
                {tr("Federal coverage", "Couverture fédérale")}
              </p>
              <p>
                {blocks.length
                  ? tr(
                      `These completions span ${acts} federal ${acts === 1 ? "act" : "acts"} and account for ${((100 * blocks.length) / live.blocks.length).toFixed(1)}% of all tracked blocks.`,
                      `Lois fédérales touchées : ${acts}. Part des blocs suivis terminés ce jour-là : ${((100 * blocks.length) / live.blocks.length).toFixed(1).replace(".", ",")} %.`,
                    )
                  : tr(
                      "No blocks were marked complete on this date.",
                      "Aucun bloc terminé à cette date.",
                    )}
              </p>
              <progress
                aria-label={tr("Current coverage", "Couverture actuelle")}
                value={completed}
                max={live.blocks.length}
              />
              <strong>
                {completed} / {live.blocks.length}{" "}
                {tr("blocks complete now", "blocs terminés à ce jour")}
              </strong>
              <div className="spread">
                <h2>{tr("Updates", "Mises à jour")}</h2>
                <AvatarFaces people={people} />
              </div>
              {!events.length && (
                <p>
                  {tr(
                    "No dated completions or reviews. See the commits below.",
                    "Aucune réalisation ni révision datée. Voir les commits ci-dessous.",
                  )}
                </p>
              )}
              <div className="dailyEvents">
                {events.map(({ b, login, kind, url }, i) => (
                  <a className="dailyRow" href={url} key={i}>
                    {login && (
                      <AvatarFaces people={[face(login)]} links={false} />
                    )}
                    <div>
                      <small>
                        {kind} · {login ? "@" + login : b.act}
                      </small>
                      <strong>{blockTitle(b.id, b.title, lang)} →</strong>
                    </div>
                  </a>
                ))}
              </div>
            </section>
            <FederalWheel
              key={date}
              highlight={new Set(blocks.map((b) => b.id))}
            />
          </div>
          <Log
            key={date}
            updates={day.updates ?? archive?.[date] ?? []}
            expected={day.commits}
            pending={!archive && !day.updates}
            repo={repo}
          />
        </>
      ) : (
        <p>
          {tr("No record for this date.", "Aucune donnée pour cette date.")}
        </p>
      )}
    </div>
  );
}
function face(github: string) {
  return { github, avatar: "https://github.com/" + github + ".png?size=72" };
}
function Log({
  updates,
  expected,
  pending,
  repo,
}: {
  updates: CommitUpdate[];
  expected: number;
  pending: boolean;
  repo: string;
}) {
  const { tr } = useCivic();
  const [query, search] = useState(""),
    [limit, show] = useState(25);
  const rows = updates.filter((u) =>
    [u.title, u.name, u.github, u.sha]
      .join(" ")
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  );
  const label = tr(
    "Search commits or authors",
    "Rechercher un commit ou un auteur",
  );
  return (
    <section>
      <h2>{tr("Commit history", "Historique des commits")}</h2>
      <p>
        {tr(
          "Grouped by author date, including merges. A block can take several commits to complete.",
          "Par date de rédaction, fusions comprises. Un bloc peut nécessiter plusieurs commits.",
        )}
      </p>
      {pending
        ? "…"
        : updates.length !== expected && (
            <p>
              {tr(
                "Archive differs from live totals.",
                "Les archives diffèrent des totaux en direct.",
              )}{" "}
              <a href={repo + "/commits/main/"}>GitHub ↗</a>
            </p>
          )}
      <input
        type="search"
        placeholder={label}
        aria-label={label}
        value={query}
        onChange={(e) => {
          search(e.target.value);
          show(25);
        }}
      />{" "}
      {rows.length} / {updates.length}
      {rows.slice(0, limit).map((u) => (
        <a className="dailyRow" key={u.sha} href={repo + "/commit/" + u.sha}>
          {u.github ? (
            <AvatarFaces people={[face(u.github)]} links={false} />
          ) : (
            <b>{u.name.slice(0, 1)}</b>
          )}
          <div>
            <small>
              {u.github ? "@" + u.github : u.name} · {u.sha.slice(0, 7)}
            </small>
            <strong>{u.title} ↗</strong>
          </div>
        </a>
      ))}
      {rows.length > limit && (
        <button className="btn" onClick={() => show(limit + 25)}>
          {tr("Show more", "Voir plus")}
        </button>
      )}
    </section>
  );
}
