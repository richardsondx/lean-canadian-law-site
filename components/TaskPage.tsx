"use client";
import RegionalActivity from "./RegionalActivity";
import NextPriority from "./NextPriority";
import { GateAction } from "./BuildingPath";
import { TaskCredit } from "./TaskCredit";
import { cityPath, contributionPath, parentOf } from "@/lib/city";
import { cities } from "@/lib/building.mjs";
import { useEffect, useState } from "react";
import { allTasks, levels, tree, esa, status } from "@/lib/regional-tasks";
import { useCivic } from "./Civic";
import CopyBox from "./CopyBox";
import { useEvidence } from "./Evidence";
export default function TaskPage({ id }: { id: string }) {
  const { lang, live, tr } = useCivic();
  const t = allTasks(lang === "fr").find((x) => x.id === id)!;
  const evidence = useEvidence(id);
  const { data, act, error, busy } = evidence;
  const [search, update] = useState(""),
    [answer, edit] = useState("");
  useEffect(() => {
    update(location.search);
  }, []);
  const params = new URLSearchParams(search),
    from = params.get("from"),
    filter = params.get("filter");
  const i = levels.indexOf(params.get("layer") || "rules"),
    index = i < 0 ? 1 : i,
    level = levels[index],
    toronto = id === tree,
    pilot = id === esa || toronto;
  const city =
    t.scope === "municipal"
      ? t.slug
      : from && Object.hasOwn(cities, from)
        ? from
        : "";
  const back = city
    ? cityPath(city)
    : from === "province" || (t.plan && t.scope === "provincial")
      ? "/jurisdictions/" + t.slug + "/"
      : t.scope === "base"
        ? "/national-building-code/"
        : "/contribute/?scope=provincial";
  const url =
    from === "nbc" || (!city && t.scope === "base")
      ? "/national-building-code/#" + (t.scope === "base" ? "layer-" + level : "downstream")
      : from === "contribute" && city
      ? contributionPath(parentOf(city), city, level)
      : city
        ? cityPath(city) +
          (t.scope === "municipal" ? "#layer-" + level : "#dependencies")
        : from === "province"
          ? back + "#layer-" + level
          : back +
            (back.includes("?") ? "&" : "?") +
            "layer=" +
            level +
            (filter ? "&filter=" + encodeURIComponent(filter) : "") +
            "#layers";
  const stage = status(t, index, data),
    work = data?.work,
    merged = data?.merged.find((m) => m.layer === level);
  const submission = stage === "done"
    ? undefined
    : live.submissions.open.find(
        (pr) =>
          !pr.draft &&
          pr.block === id &&
          pr.title.toLowerCase() === `${level}: ${id}`,
      );
  const names = [
    tr("Text", "Texte"),
    tr("Rules", "Règles"),
    tr("Logic", "Logique"),
    tr("Meaning", "Sens"),
  ];
  const scope =
    id === esa
      ? tr(
          "Split eating periods · One consecutive five-hour window, a covered employee and two actual breaks. Check agreement and total minutes. This model does not decide general compliance.",
          "Pauses-repas · Une période de cinq heures consécutives, un employé visé et deux pauses. Vérifiez l’accord et la durée totale.",
        )
      : t.plan
        ? lang === "fr"
          ? t.plan.briefFr
          : t.plan.brief
        : t.source?.review;
  const prompt = toronto
    ? `Work locally in municipal-repos/lean-toronto-law. Inspect docs/813-12f.json and verify docs/813.pdf page 16 and its SHA-256 against the manifest. ${scope} Run python3 tools/contribute.py read. Check the active layer is ${level}. Use python3 tools/contribute.py ACTION @me "ANSWER" ${level} for claim, submit, judge and merge in order. Use "" except on submit. Submit fallback (none of A–E applies) or always, any or all, >= or > and a whole millimetre threshold. Inspect feedback and git show of the passing revision before merging. Stop if the source differs. Do not push or publish.`
    : `Work locally in provincial-repos/lean-ontario-law. Inspect docs/esa-20-2.json and verify the English and French sources. Scope: ${scope} Run python3 tools/contribute.py read. Use python3 tools/contribute.py ACTION @me "ANSWER" ${level} for claim, submit, judge and merge in order. Use "" except on submit. Submit agreement or always, then >= or > and a whole minute threshold. Inspect the feedback and approved commit before merging. Do not push or publish.`;
  const run = (action: string) => {
    void act(action, "@me", answer, level);
  };
  const owner = !!data?.account && work?.account?.id === data.account.id;
  return (
    <div className="wrap blockPage">
      <header className="blockHero">
        <div>
          <p className="blockCrumb">
            <a href={url}>← {from === "nbc" ? tr("National Building Code", "Code national du bâtiment") : tr("Tasks", "Tâches")}</a> / {t.code} ·{" "}
            {names[index]}
          </p>
          <h1>{t.title}</h1>
          <p className="blockScope">{scope}</p>
          {id === esa ? (
            <p>
              <a href="https://www.ontario.ca/laws/statute/00e41">
                e-Laws EN ↗
              </a>{" "}
              · <a href="https://www.ontario.ca/lois/loi/00e41">FR ↗</a> ·
              2026-12-10
            </p>
          ) : t.plan ? (
            <a href={t.plan.issuerUrl}>{t.plan.sourceDoc} ↗</a>
          ) : (
            <a
              href={
                "https://github.com/richardsondx/" +
                t.repo +
                "/blob/" +
                t.source.revision +
                "/" +
                t.source.file
              }
            >
              {t.source.file} ↗
            </a>
          )}
        </div>
        <aside>
          <p className="kicker">
            {tr("Layer", "Niveau")} 0{index + 1}
          </p>
          <h2>{names[index]}</h2>
          <p aria-live="polite">
            {submission
              ? tr("Submitted", "Soumis")
              : stage === "done"
                ? tr("Done", "Terminé")
                : stage === "waiting"
                  ? data?.publicFeed || !pilot || t.plan
                    ? tr("Locked", "Verrouillé")
                    : tr("Pending", "En attente")
                  : stage === "claimed"
                    ? tr("Claimed", "Réservé")
                    : !pilot
                      ? tr("Open for review", "Révision ouverte")
                      : tr("Open", "Libre")}
          </p>
          {submission && (
            <p>
              {submission.checks === "failed" && (
                <>
                  {tr(
                    "Merge blocked by failing CI checks.",
                    "Fusion bloquée par l’échec des vérifications CI.",
                  )}{" "}
                </>
              )}
              <a href={submission.url}>PR #{submission.number} ↗</a>
            </p>
          )}
          <TaskCredit task={t} index={index} data={data} detail />
          {t.plan && !pilot && !submission && (
            <>
              <p>
                {tr("Original assignment", "Affectation initiale")} ·{" "}
                {t.plan.state}
              </p>
              {t.plan.holder && (
                <a href={"https://github.com/" + t.plan.holder}>
                  <img
                    width="24"
                    alt=""
                    src={"https://github.com/" + t.plan.holder + ".png?size=48"}
                  />{" "}
                  @{t.plan.holder}
                </a>
              )}
            </>
          )}
        </aside>
      </header>
      <NextPriority
        tasks={[t]}
        data={data}
        current={index}
        from={city || from || (t.source ? "province" : "hub")}
      />
      {!submission && !(
        data?.publicFeed &&
        stage === "waiting" &&
        data.gates?.[id]?.next &&
        !data.gates[id].blockers.length
      ) && (
        <section className="block pilot" id="agent">
          <p className="kicker">
            {t.repo} · {names[index]}
          </p>
          <h2>
            {
              [
                tr("Check the source", "Vérifier la source"),
                tr("Encode the rule", "Encoder la règle"),
                tr("Prove equivalence", "Prouver l’équivalence"),
                tr("Compare the readings", "Comparer les lectures"),
              ][index]
            }
          </h2>
          {data?.publicFeed ||
          !pilot ||
          (toronto &&
            stage === "waiting" &&
            data?.gates?.[id]?.blockers.length) ? (
            <GateAction
              key={level}
              task={t}
              index={index}
              city={city}
              {...evidence}
            />
          ) : (
            <>
              <p>
                Local Git · Lean 4.23 · Model equivalence only.{" "}
                {toronto
                  ? "The English reading is pinned to page 16. Meaning checks the same reading and earns no bilingual points."
                  : "The two reference predicates were prepared together."}{" "}
                Independent legal review is pending.
              </p>
              {error && <p role="alert">{error}</p>}
              {merged && (
                <p>
                  Accepted · @{merged.name} · +{merged.points} ·{" "}
                  <code>{merged.sha.slice(0, 10)}</code>
                </p>
              )}
              {data && data.level === level && (
                <>
                  {data.account ? (
                    <>
                      <CopyBox
                        text={
                          prompt +
                          " Confirm @" +
                          data.account.login +
                          " in the read response before claiming."
                        }
                        label="Agent brief"
                      />
                      <p className="contributor-cell">
                        <img
                          src={data.account.avatar}
                          className="avatar"
                          alt=""
                          width={34}
                          height={34}
                        />
                        @{data.account.login} ·{" "}
                        {tr(
                          "GitHub account on this Mac",
                          "Compte GitHub sur ce Mac",
                        )}
                      </p>
                    </>
                  ) : (
                    <p>
                      {tr(
                        "GitHub account unavailable. Check the local GitHub CLI sign-in.",
                        "Compte GitHub indisponible. Vérifiez la connexion locale.",
                      )}
                    </p>
                  )}
                  {!work ? (
                    <button
                      className="btn"
                      disabled={!data.account || busy}
                      onClick={() => run("claim")}
                    >
                      Claim task
                    </button>
                  ) : (
                    <>
                      <p>
                        Claimed by @{work.name} · {work.status}{" "}
                        {work.sha?.slice(0, 10)}
                      </p>
                      {work.answer && <code>{work.answer}</code>}
                      {work.feedback && (
                        <pre role="status">{work.feedback}</pre>
                      )}
                      {owner && (
                        <>
                          {["claimed", "revise"].includes(work.status) && (
                            <>
                              <label>
                                {toronto
                                  ? "Condition · fallback (none of A–E) or always, any or all stems, comparison and millimetres"
                                  : "Condition · agreement or always, comparison and total minutes"}
                                <input
                                  value={answer}
                                  placeholder={
                                    toronto
                                      ? "fallback any >= 300"
                                      : "agreement >= 30"
                                  }
                                  onChange={(e) => edit(e.target.value)}
                                />
                              </label>
                              <button
                                className="btn"
                                disabled={!answer || busy}
                                onClick={() => run("submit")}
                              >
                                Submit for review
                              </button>
                            </>
                          )}
                          {work.status === "submitted" && (
                            <button
                              className="btn"
                              disabled={busy}
                              onClick={() => run("judge")}
                            >
                              Run Lean judge
                            </button>
                          )}
                          {work.status === "passed" && (
                            <button
                              className="btn"
                              disabled={busy}
                              onClick={() => run("merge")}
                            >
                              Merge locally
                            </button>
                          )}
                          <button
                            className="btn secondary"
                            disabled={busy}
                            onClick={() => run("release")}
                          >
                            Release claim
                          </button>
                        </>
                      )}
                    </>
                  )}
                </>
              )}
              <a
                className="blockRow"
                href={
                  "/contributors/?scope=" +
                  (toronto ? "municipal" : "provincial") +
                  "#local"
                }
              >
                {toronto
                  ? tr("Municipal leaderboard", "Classement municipal")
                  : tr("Provincial leaderboard", "Classement provincial")}{" "}
                →
              </a>
            </>
          )}
        </section>
      )}
      <RegionalActivity task={t} data={data} names={names} />
    </div>
  );
}
