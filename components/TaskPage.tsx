"use client";
import { cityPath } from "@/lib/city";
import { cities } from "@/lib/building.mjs";
import { useEffect, useState } from "react";
import { allTasks, levels, esa, status } from "@/lib/regional-tasks";
import { useCivic } from "./Civic";
import CopyBox from "./CopyBox";
import { useEvidence } from "./Evidence";
export default function TaskPage({ id }: { id: string }) {
  const { lang, tr } = useCivic(),
    { data, act, error, busy } = useEvidence();
  const t = allTasks(lang === "fr").find((x) => x.id === id)!;
  const [search, update] = useState(""),
    [name, set] = useState(""),
    [answer, edit] = useState("");
  useEffect(() => {
    update(location.search);
    set(localStorage.getItem("review-alias") || "");
  }, []);
  const params = new URLSearchParams(search),
    from = params.get("from"),
    filter = params.get("filter");
  const i = levels.indexOf(params.get("layer") || "rules"),
    index = i < 0 ? 1 : i,
    level = levels[index],
    pilot = id === esa;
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
        ? "/provincial/"
        : "/contribute/?scope=provincial";
  const url =
    from === "province" && !city
      ? back + "#layer-" + level
      : back +
        (back.includes("?") ? "&" : "?") +
        "layer=" +
        level +
        (filter ? "&filter=" + encodeURIComponent(filter) : "") +
        "#layers";
  const layerUrl = (l: string) => {
    const q = new URLSearchParams(search);
    q.set("layer", l);
    return "?" + q;
  };
  const stage = status(t, index, data),
    work = data?.work,
    merged = data?.merged.find((m) => m.layer === level);
  const names = [
    tr("Text", "Texte"),
    tr("Rules", "Règles"),
    tr("Logic", "Logique"),
    tr("Meaning", "Sens"),
  ];
  const scope = pilot
    ? tr(
        "Split eating periods · One consecutive five-hour window, a covered employee and two actual breaks. Check agreement and total minutes. This model does not decide general compliance.",
        "Pauses-repas · Une période de cinq heures consécutives, un employé visé et deux pauses. Vérifiez l’accord et la durée totale.",
      )
    : t.plan
      ? lang === "fr"
        ? t.plan.briefFr
        : t.plan.brief
      : t.source?.review;
  const prompt = `Work locally in provincial-repos/lean-ontario-law. Inspect docs/esa-20-2.json and verify the English and French sources. Scope: ${scope} Run python3 tools/contribute.py read. Use python3 tools/contribute.py ACTION ALIAS "ANSWER" ${level} for claim, submit, judge and merge in order. Use "" except on submit. Submit agreement or always, then >= or > and a whole minute threshold. Inspect the feedback and approved commit before merging. Do not push or publish.`;
  const run = (action: string) => {
    localStorage.setItem("review-alias", name);
    void act(action, name, answer, level);
  };
  const owner = work?.name === name;
  return (
    <div className="wrap blockPage">
      <header className="blockHero">
        <div>
          <p className="blockCrumb">
            <a href={url}>← {tr("Tasks", "Tâches")}</a> / {t.code} ·{" "}
            {names[index]}
          </p>
          <h1>{t.title}</h1>
          <p className="blockScope">{scope}</p>
          {pilot ? (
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
          <p>
            {stage === "done"
              ? tr("Recorded", "Enregistré")
              : stage === "waiting"
                ? tr("Pending", "En attente")
                : stage === "claimed"
                  ? "@" + work?.name
                  : tr("Open", "Libre")}
          </p>
          {t.plan && (
            <>
              <p>
                {tr("Draft status", "État provisoire")} · {t.plan.state}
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
      <section className="layerPicker" data-layer={level}>
        <div className="layerButtons">
          {names.map((n, k) => (
            <button
              key={n}
              aria-pressed={k === index}
              onClick={() => location.assign(layerUrl(levels[k]))}
            >
              0{k + 1} {n}
            </button>
          ))}
        </div>
      </section>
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
        {t.plan ? (
          <>
            <p>
              {tr(
                "Planning record only. No verified layer evidence or new claims.",
                "Planification seulement. Aucune preuve vérifiée ni nouvelle réservation.",
              )}
            </p>
            <p>
              {t.plan.layer === 1
                ? tr(
                    "Independent source review required.",
                    "Révision indépendante requise.",
                  )
                : t.plan.layer === 2
                  ? tr(
                      "Requires both national reviews.",
                      "Les deux vérifications nationales sont requises.",
                    )
                  : tr(
                      "Requires provincial and city building checks and earlier local reviews.",
                      "Les contrôles provinciaux et municipaux préalables sont requis.",
                    )}
            </p>
            <a
              href={
                city
                  ? cityPath(city) + "#dependencies"
                  : "/provincial/#provinces"
              }
            >
              {tr("Building code prerequisites", "Prérequis du code")} →
            </a>
          </>
        ) : !pilot ? (
          <p>
            {tr(
              "The repository identifies this scope. A versioned source and independent review are required before claiming Rules.",
              "L’article est indexé. Une source datée et une vérification indépendante sont requises.",
            )}
          </p>
        ) : (
          <>
            <p>
              Local Git · Lean 4.23 · Model equivalence only. The two reference
              predicates were prepared together. Independent legal review is
              pending.
            </p>
            {error && <p role="alert">{error}</p>}
            {merged && (
              <p>
                Accepted · @{merged.name} · +{merged.points} ·{" "}
                <code>{merged.sha.slice(0, 10)}</code>
              </p>
            )}
            {data && data.level !== level && data.level && (
              <a className="blockRow" href={layerUrl(data.level)}>
                Continue to {names[levels.indexOf(data.level)]} →
              </a>
            )}
            {data && data.level === level && (
              <>
                <CopyBox text={prompt} label="Agent brief" />
                <p>
                  Or test directly here. Use the same alias in the CLI and
                  browser.
                </p>
                <label>
                  Local alias
                  <input
                    value={name}
                    onChange={(e) => set(e.target.value)}
                    placeholder="Your name"
                  />
                </label>
                {!work ? (
                  <button
                    className="btn"
                    disabled={!name || busy}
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
                    {work.feedback && <pre role="status">{work.feedback}</pre>}
                    {owner && (
                      <>
                        {["claimed", "revise"].includes(work.status) && (
                          <>
                            <label>
                              Condition · agreement or always, comparison and
                              total minutes
                              <input
                                value={answer}
                                placeholder="agreement >= 30"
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
            <a className="blockRow" href="/contributors/#local">
              Local leaderboard →
            </a>
          </>
        )}
      </section>
    </div>
  );
}
