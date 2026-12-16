"use client";
import { displayDate, torontoDay } from "@/lib/toronto.mjs";
import { meaning } from "@/lib/meaning";
import { completion, layerHistory } from "@/lib/completion";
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
    displayDate(d, lang + "-CA", {
      day: "numeric",
      month: long ? "long" : "short",
      ...(long ? { weekday: "long", year: "numeric" } : {}),
    });
  const done = live.blocks.filter((b) => b.status === "done");
  const dated = done.flatMap((block) => {
    const landing = completion(block, live);
    return landing ? [{ block, day: landing.date, pr: landing.pr }] : [];
  });
  const blocks = dated
    .filter((entry) => entry.day === date)
    .map((entry) => entry.block);
  const acts = new Set(blocks.map((b) => b.act)).size;
  const prior = new Set(
    dated
      .filter((entry) => entry.day < (date ?? ""))
      .map((entry) => entry.block.id),
  );
  const earlier = prior.size;
  const sources = dated.filter((entry) => entry.day === date && entry.pr);
  const throughDay = earlier + blocks.length;
  // Keep a consistent scope across dates without assigning undated completions to a day.
  const undated = done.length - dated.length;
  const tracked = live.blocks.length - undated;
  const segments = [
    { label: tr("Earlier", "Avant"), count: earlier, color: "var(--green)" },
    {
      label: tr("On this day", "Ce jour-là"),
      count: blocks.length,
      color: "#cc491e",
    },
    {
      label: tr("Remaining", "Restants"),
      count: tracked - throughDay,
      color: "var(--surface-strong)",
    },
  ];
  const reviews = live.blocks.flatMap((b) =>
    (live.judgingHistory[b.id] ?? [])
      .filter((v) => torontoDay(v.date) === date)
      .map((v) => ({ b, v })),
  );
  const repo = "https://github.com/richardsondx/lean-canadian-law";
  const logic = layerHistory(live).filter(
    (row) => date && row.dates[2] === date,
  );
  const proofs = meaning(date);
  const events = [
    ...layerHistory(live, date)
      .filter((row) => date && row.dates[3] === date)
      .map(({ block: b }) => ({
        b,
        login: null,
        kind:
          tr("Meaning first reported", "Première preuve de sens") +
          " · " +
          proofs.blocks[b.id].verified +
          "/" +
          proofs.blocks[b.id].encoded,
        url: proofs.url,
      })),
    ...logic.map(({ block: b, lifter, pr }) => ({
      b,
      login: lifter ?? null,
      kind: tr("Logic added", "Logique ajoutée"),
      url: pr ? repo + "/pull/" + pr : "/b/" + b.id,
    })),
    ...blocks.map((b) => ({
      b,
      login: holderUsername(b.holder),
      kind: tr("Rules completed", "Règles terminées"),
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
                  [blocks.length, tr("Rules blocks", "Blocs de règles")],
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
                {tr(
                  "Federal rules coverage",
                  "Couverture des règles fédérales",
                )}
              </p>
              <strong>
                {tr(
                  `${throughDay} of ${tracked} blocks complete by ${format(date)}`,
                  `${throughDay} blocs sur ${tracked} terminés au ${format(date)}`,
                )}
              </strong>
              <div className="coverageBar" aria-hidden="true">
                {segments.map(({ label, count, color }) => (
                  <span
                    key={label}
                    style={{ flex: count, background: color }}
                  />
                ))}
              </div>
              <div className="coverageKey">
                {segments.map(({ label, count, color }) => (
                  <span key={label}>
                    <i style={{ background: color }} />
                    {label} <b>{count}</b>
                  </span>
                ))}
              </div>
              {blocks.length > 0 && (
                <p>
                  {tr(
                    `New completions across ${acts} federal ${acts === 1 ? "act" : "acts"}.`,
                    `Lois fédérales touchées ce jour-là : ${acts}.`,
                  )}
                </p>
              )}
              {sources.length > 0 && (
                <details className="landingSources">
                  <summary>
                    {tr(
                      "Dates verified from GitHub merges",
                      "Dates vérifiées sur GitHub",
                    )}{" "}
                    ({sources.length})
                  </summary>
                  {sources.map(({ block, pr }) => (
                    <a key={block.id} href={repo + "/pull/" + pr}>
                      #{pr} · {blockTitle(block.id, block.title, lang)} ↗
                    </a>
                  ))}
                </details>
              )}
              <div className="coverageNow">
                <strong>
                  {tr("Overall coverage today", "Couverture globale actuelle")}{" "}
                  · {done.length} / {live.blocks.length}
                </strong>
                <div>
                  {tr(
                    "The chart uses today’s blocks. Text dates reflect when both language versions of each act became available.",
                    "Le graphique utilise les blocs actuels. Le texte est compté dès que les deux versions de la loi sont disponibles.",
                  )}{" "}
                  {undated > 0 &&
                    tr(
                      `Completed blocks without a date (${undated}) count only toward today’s total.`,
                      `Les blocs terminés sans date (${undated}) comptent uniquement dans le total actuel.`,
                    )}
                </div>
              </div>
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
            <FederalWheel key={date} date={date} />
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
          "Grouped by author date in Toronto time, including merges. A block can take several commits to complete.",
          "Par date de rédaction (heure de Toronto), fusions comprises. Un bloc peut nécessiter plusieurs commits.",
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
