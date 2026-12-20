"use client";
import { displayDate, torontoDay } from "@/lib/toronto.mjs";
import {completion} from "@/lib/completion";
import { useState } from "react";
import Link from "next/link";
import { useCivic } from "@/components/Civic";
import AvatarFaces from "@/components/AvatarFaces";
import { holderUsername } from "@/lib/data";
import { blockTitle } from "@/lib/i18n";
export default function About() {
  const { live, tr, lang, fmt } = useCivic();
  const [query, set] = useState(""),
    [byPerson, mode] = useState(false);
  const events: {
    date: string;
    title: string;
    person: string | null;
    url: string;
    kind: string;
  }[] = [];
  const repo = "https://github.com/richardsondx/";
  events.push(
    {
      date: "2026-12-08",
      person: "richardsondx",
      title: tr(
        "The first federal rule pilots",
        "Premiers projets pilotes fédéraux",
      ),
      url: repo + "lean-canadian-law",
      kind: "Lean",
    },
    {
      date: "2026-12-13",
      person: null,
      title: tr("Semantica joins the project", "Arrivée de Semantica"),
      url:
        repo +
        "lean-canadian-law/commit/2577ad8ace35a941e9170918431c1a806387d31c",
      kind: "Semantica",
    },
  );
  const undated = tr("Undated", "Sans date");
  const finish = (b: (typeof live.blocks)[number]) =>
    completion(b, live)?.date ||
    undated;
  for (const b of live.blocks) {
    const title = blockTitle(b.id, b.title, lang),
      url = "/b/" + b.id;
    if (b.status === "done")
      events.push({
        title,
        date: finish(b),
        person: holderUsername(b.holder),
        url,
        kind: tr("Written", "Rédaction"),
      });
    for (const v of live.judgingHistory[b.id] ?? [])
      if (v.date && v.judge)
        events.push({
          title,
          date: torontoDay(v.date),
          person: v.judge,
          url: v.pr ? repo + "lean-canadian-law/pull/" + v.pr : url,
          kind: tr("Review", "Examen"),
        });
  }
  const filtered = events.filter((e) =>
    [e.title, e.person, e.kind, e.date]
      .join(" ")
      .toLowerCase()
      .includes(query.toLowerCase().replace(/^@/, "")),
  );
  const key = (e: (typeof events)[number]) =>
    byPerson ? e.person || tr("Project", "Projet") : e.date;
  const keys = Array.from(new Set(filtered.map(key))).sort();
  const date = (v: string) =>
    v === undated
      ? v
      : displayDate(v, lang + "-CA", {
          month: "short",
          day: "numeric",
          year: "numeric",
        });
  return (
    <div className="wrap about">
      <header>
        <img src="/maple-leaf.svg" width="66" alt="" />
        <p className="kicker">
          {tr("About Lean Canadian Law", "À propos du projet")}
        </p>
        <h1>
          {tr(
            "Everyone should be able to tell what Canadian law requires of them.",
            "Au Canada, chacun devrait pouvoir comprendre ce que la loi exige de lui.",
          )}
        </h1>
        <p>
          {tr(
            "We’re volunteers turning Canadian laws and regulations into code. Writing out each condition and exception helps us spot where two readers could reach different conclusions. We want lawmakers to require that rules be clear enough for anyone to check how they apply.",
            "Notre collectif bénévole traduit les lois et règlements du Canada en code. En précisant chaque condition et chaque exception, nous repérons les passages qui se prêtent à plusieurs interprétations. Nous voulons que les législateurs exigent des règles assez claires pour que chacun puisse en vérifier l’application.",
          )}
        </p>
      </header>
      <div className="panels">
        <article>
          <h3>{tr("How it started", "Les débuts")}</h3>
          {tr(
            "Richardson Dackam began with an experiment. Could a computer check the rules in Canadian law? Today, volunteers translate those rules into Lean and check each other’s interpretations against the original text.",
            "Richardson Dackam a tenté une expérience. Un ordinateur pouvait-il vérifier les règles du droit canadien ? Aujourd’hui, des bénévoles les traduisent en Lean et confrontent leurs interprétations au texte original.",
          )}
        </article>
        <article>
          <h3>
            <a href="https://lean-lang.org/">Lean ↗</a>
          </h3>
          {tr(
            "Lean checks the steps of a proof against the rules we encode. People still have to check that those rules reflect the law.",
            "Lean vérifie chaque étape d’une preuve selon les règles codées. Il revient aux personnes de vérifier leur fidélité au texte de loi.",
          )}
        </article>
        <article>
          <h3>
            <a href={repo + "semantica"}>Semantica ↗</a>
          </h3>
          {tr(
            "Semantica connects words in a source to formal definitions. It lets reviewers see which interpretation a contributor chose and where they disagree.",
            "Semantica relie les termes du texte aux définitions formelles. Les réviseurs peuvent examiner les interprétations et repérer les désaccords.",
          )}
        </article>
      </div>
      <section id="history">
        <div className="history-heading">
          <div>
            <p className="kicker">{tr("Project history", "Historique du projet")}</p>
            <h2>{tr("The people behind the rules", "Les visages derrière les règles")}</h2>
          </div>
          <div className="history-total">
            <span>{fmt(live.activity.total)}</span>{" "}
            {tr("total commits to the federal repository", "commits au total dans le dépôt fédéral")}
          </div>
        </div>
        <p>
          {tr(
            "Growth bars count blocks by landing date or completed claim date. Work without either date appears separately.",
            "Les barres cumulent les blocs par date d’intégration ou de clôture de la demande. Les travaux sans date figurent à part.",
          )}
        </p>
        <Link className="peopleLink" href="/contributors/">
          {tr("View all contributors", "Voir tous les contributeurs")} →
        </Link>
        <div className="choices">
          <button aria-pressed={!byPerson} onClick={() => mode(false)}>
            {tr("By date", "Par date")}
          </button>
          <button aria-pressed={byPerson} onClick={() => mode(true)}>
            {tr("By contributor", "Par personne")}
          </button>
          <input
            type="search"
            placeholder={tr("Find a name or law…", "Nom ou loi…")}
            value={query}
            onChange={(e) => set(e.target.value)}
          />
        </div>
        {!keys.length && tr("No matches", "Aucun résultat")}
        {keys.map((k) => {
          const group = filtered.filter((e) => key(e) === k);
          const people = Array.from(
            new Set(group.flatMap((e) => (e.person ? [e.person] : []))),
          ).map((github) => ({
            github,
            avatar: "https://github.com/" + github + ".png?size=72",
          }));
          const total = live.blocks.filter(
            (b) => b.status === "done" && finish(b) <= k,
          ).length;
          return (
            <details key={k} open={query !== "" || undefined}>
              <summary>
                <span>{byPerson ? k : date(k)}</span>
                <div>
                  <strong>
                    {group.find(
                      (e) => e.kind === "Lean" || e.kind === "Semantica",
                    )?.title ?? group[0].title}
                  </strong>
                  <br />
                  <AvatarFaces people={people} links={false} max={8} />
                </div>
                <div>
                  {fmt(group.length)}{" "}
                  {group.length === 1
                    ? tr("event", "événement")
                    : tr("events", "événements")}
                  {!byPerson && k !== undated && (
                    <>
                      <i
                        style={{
                          width: (100 * total) / live.blocks.length + "%",
                        }}
                      />
                      {total} {tr("blocks to date", "blocs à ce jour")}
                    </>
                  )}
                </div>
              </summary>
              {group.map((e, i) => (
                <a key={i} href={e.url} className="entry">
                  {byPerson ? e.date : e.person && "@" + e.person} · {e.kind} ·{" "}
                  {e.title} ↗
                </a>
              ))}
            </details>
          );
        })}
      </section>
      <section className="joinCivic" aria-labelledby="join-title">
        <p className="kicker">{tr("Contribute","Contribuer")}</p>
        <h2 id="join-title">{tr("Help turn Canadian law into code.", "Aidez-nous à traduire le droit canadien en code.")}</h2>
        <p>{tr("Choose a section of a law and work with your agent to write its conditions and exceptions in Lean. Another contributor checks your code against the original text.","Choisissez un article de loi et utilisez votre agent pour en coder les conditions et les exceptions en Lean. Un autre bénévole vérifie ensuite que le code respecte le texte original.")}</p>
        <Link className="btn" href="/contribute/#agent">{tr("Connect your agent", "Connecter votre agent")} →</Link>
        <Link className="joinGuide" href="/contribute/">{tr("How to become a contributor", "Comment participer")}</Link>
      </section>
    </div>
  );
}
