"use client";
import Link from "next/link";
import { useState, useEffect } from "react";
import board from "@/data/building.json";
import provinces from "@/data/province-sources.json";
import { sourceTitle } from "@/lib/province-work";
import { useCivic } from "./Civic";
import { jurName } from "@/lib/i18n";
import CopyBox from "./CopyBox";
type Source = {
  en: string;
  fr: string;
  ref: string;
  op: string;
  limit: number;
  hash: string;
};
type Entry = {
  stage: number;
  name: string;
  status: string;
  draft: string;
  revision: number;
  expires: number;
  points: number;
  result?: { ok: boolean; proof: string; code: string };
};
type State = {
  version: number;
  work: Record<string, Entry>;
  merged: Record<string, Entry[]>;
  history: { action: string; key: string; at: number; row: Entry }[];
  sources: Record<string, Source>;
};

const first = "nbc-part3-fire-protection";
const route = (key: string) => "/workshop/?task=" + encodeURIComponent(key);
export const layerNames = (tr: (a: string, b: string) => string) => [
  tr("Text", "Texte"),
  tr("Rules", "Règles"),
  tr("Logic", "Logique"),
  tr("Meaning", "Sens"),
];
async function request(body: object) {
  let token = localStorage.getItem("law-workshop");
  if (!token) {
    token = crypto.randomUUID();
    localStorage.setItem("law-workshop", token);
  }
  const response = await fetch("/api/workshop", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...body, token }),
  });
  if (response.status === 404 || response.status === 501)
    throw Error("offline");
  const data = await response.json();
  if (!response.ok) throw Error(data.error);
  return data as State;
}
export function usePractice() {
  const [state, set] = useState<State>();
  const [error, fail] = useState("");
  const [busy, wait] = useState(false);
  useEffect(() => {
    let active = true;
    const read = () =>
      request({ action: "read" })
        .then((s) => {
          if (active) set((old) => (old && old.version > s.version ? old : s));
        })
        .catch(() => {
          if (active) fail("offline");
        });
    read();
    window.addEventListener("focus", read);
    return () => {
      active = false;
      window.removeEventListener("focus", read);
    };
  }, []);
  async function send(
    action: string,
    key: string,
    name: string,
    draft: string,
  ) {
    wait(true);
    fail("");
    try {
      set(await request({ action, key, name, draft, version: state?.version }));
      return true;
    } catch (e) {
      fail(e instanceof Error ? e.message : "offline");
      try {
        set(await request({ action: "read" }));
      } catch {}
      return false;
    } finally {
      wait(false);
    }
  }
  return { state, send, error, busy };
}
export function PracticeLink({ task = first }: { task?: string }) {
  const { tr } = useCivic();
  return (
    <Link className="btn secondary" href={route(task)}>
      {tr("Try a local claim", "Essayer en local")} →
    </Link>
  );
}
function Rankings({ state }: { state: State }) {
  const { tr } = useCivic();
  const [scope, choose] = useState("all");
  const scores = new Map<
    string,
    { name: string; total: number; count: number }
  >();
  const items = Object.entries(state.merged).flatMap(([key, rows]) =>
    rows.map((row) => ({ key, row })),
  );
  for (const { key, row } of items) {
    const t = board.tasks.find((t) => t.id === key);
    const group =
      t?.scope === "municipal"
        ? "municipal"
        : t?.scope === "base"
          ? "base"
          : "provincial";
    if (scope !== "all" && scope !== group) continue;
    const id = row.name.toLowerCase();
    const s = scores.get(id) || { name: row.name, total: 0, count: 0 };
    s.total += row.points;
    s.count++;
    scores.set(id, s);
  }
  return (
    <section className="localRank" id="local">
      <p className="kicker">
        {tr("Practice · This browser", "Exercice · Ce navigateur")}
      </p>
      <h2>{tr("Local leaderboard", "Classement local")}</h2>
      <p>
        {tr(
          "Only merged practice work counts. Public rankings stay unchanged.",
          "Seuls les exercices intégrés comptent. Le classement public reste inchangé.",
        )}
      </p>
      <div className="regionNav">
        {["all", "base", "provincial", "municipal"].map((s, i) => (
          <button key={s} aria-pressed={scope === s} onClick={() => choose(s)}>
            {
              [
                tr("All", "Tous"),
                tr("National model", "Modèle national"),
                "Provincial",
                "Municipal",
              ][i]
            }
          </button>
        ))}
      </div>
      {scores.size ? (
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>{tr("Contributor", "Personne")}</th>
              <th>{tr("Merges", "Fusions")}</th>
              <th>Points</th>
            </tr>
          </thead>
          <tbody>
            {[...scores.values()]
              .sort((a, b) => b.total - a.total || a.name.localeCompare(b.name))
              .map((s, i) => (
                <tr key={s.name}>
                  <td>{i + 1}</td>
                  <td>@{s.name}</td>
                  <td>{s.count}</td>
                  <td>
                    <strong>{s.total}</strong>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      ) : (
        <p>
          {tr(
            "No merges in this view yet.",
            "Aucune fusion ici pour le moment.",
          )}
        </p>
      )}
      <p>
        {tr(
          "Text establishes the source. Rules earn 100 + 1 for one rule, Logic 75 and Meaning 50.",
          "Le texte établit la source. Règles rapporte 100 + 1 pour une règle, Logique 75 et Sens 50.",
        )}
      </p>
    </section>
  );
}
export function LocalBoard() {
  const { state } = usePractice();
  const { tr } = useCivic();
  useEffect(() => {
    if (state && location.hash === "#local")
      document.getElementById("local")?.scrollIntoView();
  }, [!!state]);
  return state ? (
    <>
      <Rankings state={state} />
      <Link href="/workshop/">
        {tr("Open contributor workshop", "Ouvrir l’atelier")} →
      </Link>
    </>
  ) : null;
}
export function Workshop() {
  const { tr, lang, live } = useCivic();
  const { state, send, busy, error } = usePractice();
  const [key, pick] = useState(first);
  const [name, rename] = useState("");
  const [draft, write] = useState("");
  const [notice, say] = useState("");
  const [confirm, reset] = useState(false);
  const levels = layerNames(tr);
  const date = (d: number) =>
    new Date(d * 1000).toLocaleString(lang + "-CA", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  const jobs = board.tasks
    .map((t) => ({
      key: t.id,
      label:
        (t.scope === "ontario"
          ? "Ontario"
          : t.city === "nbc"
            ? "NBC"
            : t.city.charAt(0).toUpperCase() + t.city.slice(1)) +
        " · " +
        (lang === "fr" ? t.titleFr : t.title),
      repo: t.repo,
    }))
    .concat(
      provinces.map((j) => ({
        key: j.id,
        label:
          jurName(
            j.slug,
            live.jurisdictions.find((p) => p.slug === j.slug)?.name || j.slug,
            lang,
          ) +
          " · " +
          sourceTitle(j, lang === "fr"),
        repo: j.repo,
      })),
    );
  const job = jobs.find((j) => j.key === key) || jobs[0];
  const row = state?.work[key],
    merged = state?.merged[key] || [],
    stage = merged.length;
  const src = state?.sources[key];
  const events =
    state?.history
      .filter((e) => e.key === key)
      .slice()
      .reverse() || [];
  useEffect(() => {
    const restore = () => {
      const k = new URLSearchParams(location.search).get("task");
      pick(
        k &&
          [
            ...board.tasks.map((t) => t.id),
            ...provinces.map((p) => p.id),
          ].includes(k)
          ? k
          : first,
      );
    };
    restore();
    rename(localStorage.getItem("law-alias") || "");
    window.addEventListener("popstate", restore);
    return () => window.removeEventListener("popstate", restore);
  }, []);
  useEffect(() => {
    write(row?.draft || "");
    reset(false);
  }, [key, row?.draft, stage]);
  useEffect(() => {
    say("");
  }, [key]);
  const words: Record<string, string> = {
    claimed: tr("Claimed", "Réservé"),
    changes: tr("Changes requested", "Corrections demandées"),
    submitted: tr("Awaiting judgment", "En attente"),
    accepted: tr("Accepted", "Accepté"),
    claim: tr("Claim", "Réservation"),
    release: tr("Release", "Libération"),
    submit: tr("Submission", "Soumission"),
    judge: tr("Judgment", "Évaluation"),
    merge: tr("Merge", "Fusion"),
    source: tr(
      "Citation matches the pinned practice source.",
      "La référence correspond à la source.",
    ),
    kernel: tr(
      "Lean verified the generated proof.",
      "Lean a vérifié la preuve générée.",
    ),
    citation: tr(
      "Use the exact DEMO reference shown above.",
      "Utilisez la référence DEMO exacte.",
    ),
    operator: tr(
      "Check the comparison and threshold against the source.",
      "Vérifiez la comparaison et le seuil.",
    ),
    mismatch: tr(
      "Lean found a mismatch. Check whether the threshold is included.",
      "Lean relève une différence. Vérifiez si le seuil est inclus.",
    ),
    boundary: tr(
      "Incorrect result at this value",
      "Résultat incorrect pour cette valeur",
    ),
    format: tr("Check the input format below.", "Vérifiez le format indiqué."),
    name: tr(
      "Use 1–32 letters, numbers, underscores or hyphens.",
      "Utilisez 1 à 32 lettres, chiffres, tirets ou traits de soulignement.",
    ),
    stale: tr(
      "This claim changed. Review the refreshed task.",
      "La réservation a changé. Vérifiez la tâche actualisée.",
    ),
    limit: tr(
      "Two claims per person in each of Rules and Logic.",
      "Deux réservations par personne pour chaque niveau Règles et Logique.",
    ),
    unavailable: tr(
      "Judge unavailable. Your submission is saved. Retry.",
      "Évaluation indisponible. Travail enregistré. Réessayez.",
    ),
  };
  async function act(action: string) {
    const ok = await send(action, key, name.trim(), draft);
    say("");
    if (!ok) return;
    localStorage.setItem("law-alias", name.trim());
    if (action === "merge") {
      say(
        levels[stage] +
          " · " +
          tr("Merged locally", "Fusion locale") +
          " · +" +
          [0, 101, 75, 50][stage] +
          " pts",
      );
      write("");
    }
    if (action === "release" || action === "reset") {
      write("");
      reset(false);
    }
  }
  function change(k: string) {
    history.pushState(null, "", route(k));
    pick(k);
    say("");
  }
  const k = src?.limit || 0;
  const sample = src
    ? [
        src.ref,
        `n ${src.op} ${k}`,
        `n ${src.op} ${k}`,
        (
          { ">=": "011", "<=": "110", ">": "001", "<": "100" } as Record<
            string,
            string
          >
        )[src.op],
      ][stage]
    : "";
  const instructions = [
    tr(
      "Enter the practice reference exactly as printed. This pins both language versions.",
      "Saisissez la référence exacte pour fixer les deux versions.",
    ),
    tr(
      "Encode one rule as n, a comparison and a whole number. Use >=, <=, > or <.",
      "Encodez la règle avec n, une comparaison et un entier. Utilisez >=, <=, > ou <.",
    ),
    tr(
      "Write a Lean comparison over n : Nat. The judge checks equivalence for every natural number.",
      "Écrivez une comparaison Lean sur n : Nat. Le juge vérifie l’équivalence pour tout entier naturel.",
    ),
    tr(
      `Read both versions. For ${k - 1}, ${k}, ${k + 1}, enter three digits in order. Use 1 for true and 0 for false.`,
      `Comparez les versions. Pour ${k - 1}, ${k}, ${k + 1}, entrez trois chiffres. 1 signifie vrai et 0 faux.`,
    ),
  ];
  const mine = row?.name === name.trim();
  const editable = row && ["claimed", "changes"].includes(row.status);
  return (
    <div className="wrap workshop">
      <p className="kicker">
        {tr(
          "Local practice · No public writes",
          "Exercice local · Aucune publication",
        )}
      </p>
      <h1>{tr("Contributor workshop", "Atelier de contribution")}</h1>
      <p>
        {tr(
          "Practice on a fictional bilingual clause. Each exercise is independent of the public board and its release phases. Nothing leaves this local judge.",
          "Exercez-vous sur une disposition bilingue fictive. Chaque exercice est indépendant du tableau public et de ses phases. L’évaluation se fait en local.",
        )}
      </p>
      {error && (
        <p role="alert">
          {words[error] ||
            tr(
              "Local service unavailable. Start the workshop server and refresh.",
              "Service local indisponible. Démarrez le serveur et actualisez.",
            )}
        </p>
      )}
      {!state || !src ? null : (
        <>
          <div className="workFields">
            <label>
              {tr("Practice task", "Exercice")}
              <select
                disabled={busy}
                value={key}
                onChange={(e) => change(e.target.value)}
              >
                {jobs.map((j) => (
                  <option key={j.key} value={j.key}>
                    {j.label} · {state.merged[j.key]?.length || 0}/4{" "}
                    {state.work[j.key] ? "@" + state.work[j.key].name : ""}
                  </option>
                ))}
              </select>
            </label>
            <label>
              {tr("Local alias", "Pseudo local")}
              <input
                disabled={busy}
                placeholder="alex"
                value={name}
                maxLength={32}
                onChange={(e) => rename(e.target.value)}
              />
            </label>
          </div>
          <div className="workSteps">
            {levels.map((l, i) => (
              <div
                key={l}
                data-done={stage > i}
                aria-current={stage === i ? "step" : undefined}
              >
                <b>
                  {stage > i ? "✓" : i + 1} {l}
                </b>
                <span>
                  {stage > i
                    ? "@" + merged[i].name
                    : stage === i
                      ? row
                        ? words[row.status]
                        : tr("Available", "Disponible")
                      : tr("Locked", "Bloqué")}
                </span>
              </div>
            ))}
          </div>
          <div className="workGrid">
            <section>
              <p className="kicker">{job.repo}</p>
              <h2>{job.label}</h2>
              <p className="workRef">{src.ref}</p>
              <p lang="en">
                <b>EN</b> · {src.en}
              </p>
              <p lang="fr">
                <b>FR</b> · {src.fr}
              </p>
              <details>
                <summary>
                  {tr("Source fingerprint", "Empreinte de la source")}
                </summary>
                <code>SHA-256 · {src.hash}</code>
              </details>
              {stage < 4 && (
                <>
                  <h3>{levels[stage]}</h3>
                  <p>{instructions[stage]}</p>
                  <details>
                    <summary>
                      {tr("Agent brief", "Consignes pour l’agent")}
                    </summary>
                    <CopyBox
                      text={
                        tr(
                          "Local exercise only. Return only the answer. Do not publish.",
                          "Exercice local. Retournez uniquement la réponse. Ne publiez rien.",
                        ) +
                        " " +
                        src.ref +
                        " · " +
                        src.en +
                        " " +
                        src.fr +
                        " " +
                        instructions[stage]
                      }
                    />
                  </details>
                </>
              )}
            </section>
            <section aria-live="polite">
              {notice && (
                <p className="workSuccess">
                  {notice} ·{" "}
                  <a href="#local">{tr("View rank", "Classement")} ↓</a>
                </p>
              )}
              {stage === 4 ? (
                <>
                  <h2>
                    {tr("All four layers merged", "Quatre niveaux intégrés")}
                  </h2>
                  <p>
                    {tr(
                      "Choose another task or inspect your results below.",
                      "Choisissez un autre exercice ou consultez les résultats.",
                    )}
                  </p>
                </>
              ) : !row ? (
                <>
                  <h2>
                    {tr("Claim", "Réserver")} · {levels[stage]}
                  </h2>
                  <p>
                    {tr(
                      "Enter a local alias above. A claim lasts 48 hours, renewed by progress for up to 14 days.",
                      "Entrez un pseudo. La réservation dure 48 heures, renouvelables pendant 14 jours.",
                    )}
                  </p>
                  <button
                    className="btn"
                    disabled={busy || !name.trim()}
                    onClick={() => act("claim")}
                  >
                    {tr("Claim task", "Réserver")} →
                  </button>
                </>
              ) : (
                <>
                  <h2>{words[row.status]}</h2>
                  <p>
                    @{row.name} · {tr("Expires", "Expire le")}{" "}
                    {date(row.expires)}
                  </p>
                  {row.result && (
                    <>
                      <p className={row.result.ok ? "workSuccess" : "workFail"}>
                        {words[row.result.code]}{" "}
                        {row.result.code === "boundary" && row.result.proof}
                      </p>
                      {row.result.proof &&
                        stage > 0 &&
                        row.result.code !== "boundary" && (
                          <details>
                            <summary>
                              {tr("Inspect Lean proof", "Voir la preuve Lean")}
                            </summary>
                            <pre>{row.result.proof}</pre>
                          </details>
                        )}
                    </>
                  )}
                  {!mine ? (
                    <p>
                      {tr(
                        "This task is held. Switch back to its alias or choose another exercise.",
                        "Cette tâche est réservée. Revenez au pseudo indiqué ou changez d’exercice.",
                      )}
                    </p>
                  ) : (
                    <>
                      {editable ? (
                        <>
                          <label>
                            {tr("Your submission", "Votre proposition")}
                            <input
                              value={draft}
                              disabled={busy}
                              onChange={(e) => write(e.target.value)}
                              maxLength={300}
                            />
                          </label>
                          <div className="workActions">
                            <button
                              className="btn"
                              disabled={busy || !draft.trim()}
                              onClick={() => act("submit")}
                            >
                              {row.revision
                                ? tr("Resubmit", "Soumettre à nouveau")
                                : tr("Submit for review", "Soumettre")}{" "}
                              →
                            </button>
                            <button
                              className="btn secondary"
                              disabled={busy}
                              onClick={() => write(sample)}
                            >
                              {tr("Fill example", "Exemple")}
                            </button>
                          </div>
                        </>
                      ) : (
                        <>
                          <p>
                            {tr("Revision", "Version")} {row.revision}
                          </p>
                          <pre>{row.draft}</pre>
                          {row.status === "submitted" ? (
                            <button
                              className="btn"
                              disabled={busy}
                              onClick={() => act("judge")}
                            >
                              {busy
                                ? tr("Checking…", "Vérification…")
                                : tr(
                                    "Run local judge",
                                    "Évaluer en local",
                                  )}{" "}
                              →
                            </button>
                          ) : (
                            <button
                              className="btn"
                              disabled={busy}
                              onClick={() => act("merge")}
                            >
                              {tr("Merge locally", "Fusionner en local")} · +
                              {[0, 101, 75, 50][stage]} pts
                            </button>
                          )}
                        </>
                      )}
                      <button
                        className="workLink"
                        disabled={busy}
                        onClick={() => act("release")}
                      >
                        {tr("Release claim", "Libérer la tâche")}
                      </button>
                    </>
                  )}
                </>
              )}
            </section>
          </div>
          {events.length > 0 && (
            <details className="workEvents">
              <summary>
                {tr("Task history", "Historique")} · {events.length}
              </summary>
              {events.map((e, i) => (
                <div key={i}>
                  <b>
                    {levels[e.row.stage]} · {words[e.action]} · @{e.row.name}
                  </b>{" "}
                  · {date(e.at)}{" "}
                  {e.row.revision > 0 && (
                    <>
                      {" "}
                      · v{e.row.revision} <code>{e.row.draft}</code>
                    </>
                  )}{" "}
                  {e.action === "judge" && words[e.row.result!.code]}
                  {e.action === "merge" && " +" + e.row.points + " pts"}
                </div>
              ))}
            </details>
          )}
          <Rankings state={state} />
          <div className="regionNav">
            <Link href="/contributors/#local">
              {tr("Contributors", "Contributeurs")} →
            </Link>
            <Link href="/provincial/">Provincial →</Link>
            <Link href="/provincial/">Provinces →</Link>
            {!confirm ? (
              <button onClick={() => reset(true)}>
                {tr("Reset practice", "Réinitialiser")}
              </button>
            ) : (
              <>
                <button disabled={busy} onClick={() => act("reset")}>
                  {tr(
                    "Erase all local attempts and points",
                    "Effacer tous les essais et points locaux",
                  )}
                </button>
                <button onClick={() => reset(false)}>
                  {tr("Cancel", "Annuler")}
                </button>
              </>
            )}
          </div>
        </>
      )}
    </div>
  );
}
