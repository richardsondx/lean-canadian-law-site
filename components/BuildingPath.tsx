"use client";
import { useCivic } from "./Civic";
import {
  allTasks,
  levels,
  taskLink,
  tree,
  type Task,
} from "@/lib/regional-tasks";
import { parentOf } from "@/lib/city";
import { useEvidence } from "./Evidence";
import CopyBox from "./CopyBox";
import { useState } from "react";

const order = (t: Task) =>
  t.id === "nbc-part3-fire-protection" ? 0 : (t.plan?.layer ?? 10);
function pathTasks(city: string, fr: boolean) {
  return allTasks(fr)
    .filter(
      (t) =>
        t.plan &&
        t.id !== tree &&
        (t.scope === "base" || t.slug === city || t.slug === parentOf(city)),
    )
    .sort((a, b) => order(a) - order(b));
}
export function BuildingPath({ city }: { city: string }) {
  const { lang, tr } = useCivic();
  const { data, error } = useEvidence(tree);
  const tasks = pathTasks(city, lang === "fr");
  const steps = [
    tr("National Building Code", "Code national du bâtiment"),
    tr(
      "Provincial codes and city permits",
      "Codes provinciaux et permis municipaux",
    ),
    tr("Zoning", "Zonage"),
    tr("Permit conditions", "Conditions de permis"),
    tr("Fees and licensing", "Droits et licences"),
  ];
  const gates = data?.gates;
  const ready = tasks.filter((t) => gates?.[t.id]?.next);
  const focus =
    ready.find(
      (t) => !gates?.[t.id]?.work && (!t.plan?.holder || t.plan.holder !== data?.account?.login),
    ) ?? ready[0];
  const url = (t: Task) =>
    taskLink(t, Math.min(3, gates?.[t.id]?.accepted.length ?? 0), city);
  const missing = tasks.some((t) =>
    gates?.[t.id]?.blockers.some((b) => b.startsWith("missing-")),
  );
  const titles =
    lang === "fr"
      ? ["Texte", "Règles", "Logique", "Sens"]
      : ["Text", "Rules", "Logic", "Meaning"];
  return (
    <section id="dependencies" className="buildPath panel">
      <p className="kicker">
        {tr("Prerequisite", "Prérequis")}
      </p>
      <h3>{tr("What unlocks next?", "Que peut-on débloquer ensuite ?")}</h3>
      <p>
        {tr(
          "Each block needs four accepted layers. National and provincial reviews are shared across cities and excluded from city totals.",
          "Chaque bloc exige quatre niveaux acceptés. Les révisions nationales et provinciales sont partagées et exclues des totaux municipaux.",
        )}
      </p>
      {!gates ? (
        <p role="status">
          {error ||
            tr("Checking prerequisites…", "Vérification des prérequis…")}
        </p>
      ) : (
        <>
          {city === "toronto" && !!data?.merged.length && (
            <p>
              {tr(
                "The § 813-12F pilot counts toward city coverage. It does not clear the full Chapter 813 review.",
                "L’essai du paragraphe 813-12F compte dans la couverture municipale. La révision du chapitre entier reste distincte.",
              )}
            </p>
          )}
          {focus && (
            <a href={url(focus)} className="pathFocus">
              <strong>
                {tr("Start here", "Commencer ici")} ·{" "}
                {titles[gates[focus.id].accepted.length]}
              </strong>
              <span>
                {focus.scope === "base" ? "NBC " + focus.code + " · " : ""}
                {focus.title} →
              </span>
            </a>
          )}
          {steps.map((title, i) => {
            const rows = tasks.filter((t) => t.plan?.layer === i + 1);
            const done = rows.filter(
              (t) => gates[t.id]?.accepted.length === 4,
            ).length;
            const active = rows.some((t) => gates[t.id]?.next);
            const gap =
              i === 1 &&
              (!rows.some((t) => t.scope === "provincial") ||
                !rows.some((t) => t.scope === "municipal"));
            const complete = rows.length > 0 && !gap && done === rows.length;
            return (
              <details
                key={title}
                open={active}
                className={complete ? "finished" : active ? "active" : ""}
              >
                <summary>
                  <span>
                    {i + 1}. {title}
                  </span>
                  <small>
                    {complete
                      ? tr("✓ Complete", "✓ Terminé")
                      : active
                        ? tr("Open", "Ouvert")
                        : tr("Locked", "Verrouillé")}{" "}
                    ·{" "}
                    {rows.length
                      ? done + "/" + rows.length
                      : tr("Scope needed", "À définir")}
                  </small>
                </summary>
                {rows.map((t) => (
                  <a key={t.id} className="blockRow" href={url(t)}>
                    {t.title} · {gates[t.id]?.accepted.length ?? 0}/4 →
                  </a>
                ))}
                {(!rows.length || gap) && (
                  <p>
                    {tr(
                      "Required scope has not been registered yet.",
                      "Le périmètre requis reste à définir.",
                    )}
                  </p>
                )}
              </details>
            );
          })}
          {missing && (
            <p>
              {tr(
                "Zoning stays locked until both provincial and local building reviews are registered and complete.",
                "Le zonage reste verrouillé tant que les révisions provinciales et locales ne sont pas enregistrées et terminées.",
              )}
            </p>
          )}
        </>
      )}
    </section>
  );
}

export function GateAction({
  task,
  index,
  city,
  data,
  act,
  busy,
  error,
}: { task: Task; index: number; city: string } & ReturnType<
  typeof useEvidence
>) {
  const { lang, tr } = useCivic();
  const [answer, set] = useState("");
  const gate = data?.gates?.[task.id];
  const level = levels[index];
  if (!gate)
    return (
      <p>
        {error || tr("Checking prerequisites…", "Vérification des prérequis…")}
      </p>
    );
  const accepted = gate.accepted[index];
  if (accepted && data?.publicFeed)
    return <p>{tr("Accepted", "Accepté")} · {accepted.digest?.slice(0, 10)}</p>;
  if (accepted)
    return (
      <p>
        {tr("Accepted", "Accepté")} · @{accepted.name} ·{" "}
        {tr("Reviewed by", "Révision")} @{accepted.reviewer?.login}
      </p>
    );
  const locked = gate.blockers.length > 0;
  const required = allTasks(lang === "fr")
    .filter((t) => gate.blockers.includes(t.id))
    .sort((a, b) => order(a) - order(b));
  if (locked && gate.work?.layer !== level)
    return (
      <>
        <p className="kicker">
          {tr(
            "Locked · Complete these prerequisites first",
            "Verrouillé · Prérequis à terminer",
          )}
        </p>
        {required.map((t) => (
          <a
            key={t.id}
            className="blockRow"
            href={taskLink(
              t,
              Math.min(3, data?.gates?.[t.id]?.accepted.length ?? 0),
              city || "hub",
            )}
          >
            {t.title} →
          </a>
        ))}
        {gate.blockers.some((k) => k.startsWith("missing-")) && (
          <p>
            {tr(
              "A provincial or local review is missing from the registry.",
              "Il manque une révision provinciale ou municipale.",
            )}
          </p>
        )}
      </>
    );
  if (data?.publicFeed && gate.work?.layer === level)
    return <p>{tr("Reserved by", "Réservé par")} @{gate.work.name}</p>;
  if (data?.publicFeed && !gate.next)
    return <p>{tr("Reviews are paused.", "Les révisions sont suspendues.")}</p>;
  if (gate.next !== level && gate.work?.layer !== level)
    return (
      <a
        className="blockRow"
        href={taskLink(task, gate.accepted.length, city || "hub")}
      >
        {tr("Locked · Complete", "Verrouillé · Terminer")}{" "}
        {task.source && !gate.accepted.length ? tr("source review", "la révision du texte") : [tr("Text","Texte"), tr("Rules","Règles"), tr("Logic","Logique"), tr("Meaning","Sens")][gate.accepted.length]} →
      </a>
    );
  if (data?.publicFeed) {
    const central = "https://github.com/richardsondx/lean-canadian-law";
    return <CopyBox label={tr("Agent brief", "Consignes pour l’agent")}
      text={`Review ${task.title} (${level}). Verify eligibility in ${central}/tree/main/docs and check for existing reservations. With authorization, open one issue titled "${gate.title}" in ${central}. Stop if blocked, closed or already held. Verify the pinned source and scope. Submit ${gate.path} in richardsondx/${gate.repo} using the same account. Include a separate line "Regional claim: ${central}/issues/NUMBER" in the PR body using the actual issue number. Keep the issue open. Require independent approval of the final revision before merge.`} />;
  }
  const work = gate.work;
  const send = (action: string) => act(action, "@me", answer, level);
  const owner = work && work.account.id === data?.account?.id;
  return (
    <>
      <p>
        {
          [
            tr(
              "Check the edition, exact provision and source location.",
              "Vérifiez la version, la disposition et sa localisation.",
            ),
            tr(
              "Check the extracted rules and exceptions against the source.",
              "Vérifiez les règles et exceptions par rapport à la source.",
            ),
            tr(
              "Review the Lean implementation and test boundary cases.",
              "Vérifiez le code Lean et les cas limites.",
            ),
            tr(
              "Compare the proofs with the source and resolve discrepancies.",
              "Comparez les preuves et le texte source.",
            ),
          ][index]
        }
      </p>
      <p>
        {tr(
          "This is an independent review. Existing drafting assignments stay in place. The next layer opens after acceptance.",
          "Il s’agit d’une révision indépendante. Les réservations existantes sont maintenues. Le niveau suivant s’ouvre après acceptation.",
        )}
      </p>
      {task.plan?.holder === data?.account?.login && (
        <p>
          {tr(
            "You hold the draft. Another contributor must review it.",
            "Vous avez réservé la rédaction. Une autre personne doit la vérifier.",
          )}
        </p>
      )}
      {error && <p role="alert">{error}</p>}
      {!work ? (
        <button
          className="btn"
          disabled={
            busy || !data?.account || task.plan?.holder === data?.account?.login
          }
          onClick={() => send("claim")}
        >
          {tr("Claim review", "Réserver la révision")}
        </button>
      ) : (
        <>
          <p>
            @{work.name} ·{" "}
            {work.digest
              ? tr("Awaiting independent approval", "En attente d’approbation")
              : tr("Review claimed", "Révision réservée")}
          </p>
          {work.digest && (
            <details>
              <summary>{tr("Submitted evidence", "Preuves soumises")}</summary>
              <pre>{work.answer}</pre>
              <code>{work.digest}</code>
            </details>
          )}
          {owner && (
            <>
              <label>
                {tr(
                  "Evidence URL on the first line, then edition, citation and findings.",
                  "Lien de preuve en première ligne, puis version, référence et conclusions.",
                )}
                <textarea
                  rows={5}
                  maxLength={1600}
                  value={answer}
                  onChange={(e) => set(e.target.value)}
                />
              </label>
              <button
                className="btn"
                disabled={busy || !answer}
                onClick={() => send("submit")}
              >
                {tr("Submit for review", "Soumettre")}
              </button>
              <button
                className="btn secondary"
                disabled={busy}
                onClick={() => send("release")}
              >
                {tr("Release claim", "Libérer")}
              </button>
            </>
          )}
        </>
      )}
    </>
  );
}
