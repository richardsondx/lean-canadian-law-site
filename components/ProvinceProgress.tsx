"use client";
import counts from "@/data/province-metrics.json";
import { cities } from "@/lib/building.mjs";
import { cityPath, contributionPath, parentOf } from "@/lib/city";
import {
  blocks,
  levels,
  status,
  tree,
  esa,
  writtenRules,
} from "@/lib/regional-tasks";
import { useCivic } from "./Civic";
import { useEvidence } from "./Evidence";
import { cityName } from "./Regions";

export default function ProvinceProgress({ slug }: { slug: string }) {
  const { fmt, tr, lang, live } = useCivic();
  const province = useEvidence(),
    municipal = useEvidence(tree);
  const isCity = Object.hasOwn(cities, slug);
  const national = slug === "nbc";
  const byDocument = isCity || national;
  const evidence = isCity ? municipal.data : province.data;
  const snapshot = counts[slug as keyof typeof counts];
  const tasks = blocks(
    lang === "fr",
    national ? "base" : isCity ? "municipal" : "provincial",
    slug,
  );
  const laws = new Map<string, typeof tasks>();
  for (const task of tasks) {
    const doc = task.plan?.sourceDoc;
    if (!doc) continue;
    const key = national ? tr("Part ", "Partie ") + task.code + " · " + task.title :
      task.id === tree
        ? "Toronto Municipal Code, Chapter 813, Trees"
        : task.id === "van-energy-step"
          ? "Vancouver Building By-law"
          : doc;
    laws.set(key, [...(laws.get(key) ?? []), task]);
  }
  const tracked = Object.keys(cities).filter((c) => parentOf(c) === slug);
  const available = !!tasks.length;
  const pilot = tasks.some((t) => t.id === esa);
  const rules = pilot
    ? province.data?.merged.reduce((n, m) => n + m.rules, 0)
    : available
      ? 0
      : undefined;
  const stats = byDocument
    ? ([
        [laws.size, national ? tr("Model code blocks", "Blocs du code modèle") : tr("By-laws tracked", "Règlements suivis")],
        [
          evidence ? writtenRules(tasks, evidence) : null,
          tr("Rules written", "Règles rédigées"),
        ],
        [
          evidence
            ? tasks.filter((t) => status(t, 1, evidence) === "waiting").length
            : null,
          tr("Locked Rules blocks", "Blocs de règles verrouillés"),
        ],
        [
          evidence
            ? tasks.filter((t) =>
                levels.every((_, i) => status(t, i, evidence) === "done"),
              ).length
            : null,
          tr("Blocks completed", "Blocs terminés"),
        ],
      ] as const)
    : ([
        [snapshot?.sections, tr("Provincial sections", "Articles provinciaux")],
        [rules, tr("Rules written", "Règles rédigées")],
        [
          snapshot?.internal,
          tr("Broken internal references", "Renvois internes rompus"),
        ],
        [
          snapshot?.references,
          slug === "nova-scotia"
            ? tr("References indexed", "Renvois indexés")
            : tr("References checked", "Renvois vérifiés"),
        ],
      ] as const);
  const labels = [
    national ? tr("Model code text", "Texte du code modèle") : isCity
      ? tr("Municipal text", "Texte municipal")
      : tr("Provincial text", "Texte provincial"),
    tr("Rules written", "Règles rédigées"),
    tr("Logic lifted", "Logique formalisée"),
    tr("Meaning", "Sens"),
  ];
  const rows = levels.map((level, i) => {
    const states = tasks.map((t) => status(t, i, evidence));
    return {
      level,
      done: states.filter((s) => s === "done").length,
      busy: states.filter((s) => s === "claimed").length,
    };
  });
  const citiesByCoverage = tracked
    .map((city) => {
      const items = blocks(false, "municipal", city);
      const states = items.map((t) =>
        levels.map((_, i) => status(t, i, municipal.data)),
      );
      const done = states.filter((s) => s.every((v) => v === "done")).length;
      const active = states.filter(
        (s) =>
          !s.every((v) => v === "done") &&
          s.some((v) => v === "done" || v === "claimed"),
      ).length;
      return {
        city,
        done,
        active,
        total: items.length,
        unknown: items.some((t) => t.id === tree) && !municipal.data,
      };
    })
    .sort(
      (a, b) =>
        b.done - a.done ||
        b.active - a.active ||
        b.total - a.total ||
        a.city.localeCompare(b.city),
    );
  const j = live.jurisdictions.find((j) => j.slug === slug);
  return (
    <>
      {(byDocument || snapshot) && (
        <div className="metrics provinceStats">
          {stats.map(([n, label]) => (
            <div key={label}>
              <strong>{n == null ? "—" : fmt(n)}</strong>
              {label}
            </div>
          ))}
        </div>
      )}
      <section
        className="progress-section provinceProgress"
        id="project-progress"
      >
        <p className="kicker">{tr("Project progress", "Avancement")}</p>
        <h2>{tr("How much of the law is ready?", "Où en est le projet ?")}</h2>
        <div className="split">
          <div className="panel">
            {!available ? (
              <p>
                {j?.status === "Permission needed"
                  ? tr(
                      "Source permission is required before provincial indexing can begin.",
                      "L’indexation provinciale nécessite une autorisation.",
                    )
                  : tr(
                      "No provincial blocks are registered yet.",
                      "Aucun bloc provincial enregistré.",
                    )}
              </p>
            ) : (
              rows.map(({ level, done, busy }, i) => {
                const total = i < 2 ? tasks.length : rows[1].done;
                const unknown = byDocument
                  ? !evidence
                  : i > 0 && pilot && !province.data;
                const percent =
                  total && !unknown ? Math.round((done * 100) / total) : null;
                return (
                  <a key={level} className="meter" href={"#layer-" + level}>
                    <div className="spread">
                      <span>
                        0{i + 1} · {labels[i]}
                      </span>
                      <b>{percent === null ? "—" : percent + "%"}</b>
                    </div>
                    <div aria-hidden>
                      <i
                        style={{
                          width: (total ? (100 * done) / total : 0) + "%",
                          background: i === 3 ? "#734998" : undefined,
                        }}
                      />
                      <i
                        style={{
                          width: (total ? (100 * busy) / total : 0) + "%",
                        }}
                      />
                    </div>
                    <small>
                      {unknown ? (
                        tr("Review data unavailable", "Données indisponibles")
                      ) : !total ? (
                        tr(
                          "Awaiting accepted rules",
                          "En attente de règles acceptées",
                        )
                      ) : (
                        <>
                          {fmt(done)} / {fmt(total)}{" "}
                          {i < 2
                            ? tr("registered blocks", "blocs enregistrés")
                            : total === 1
                              ? tr("block with rules", "bloc avec règles")
                              : tr("blocks with rules", "blocs avec règles")}
                          {busy > 0 &&
                            " · " + busy + tr(" in progress", " en cours")}
                          {total > done + busy &&
                            " · " +
                              (total - done - busy) +
                              tr(" remaining", " à faire")}
                        </>
                      )}
                    </small>
                  </a>
                );
              })
            )}
          </div>
          <div className="panel ledger">
            {byDocument ? (
              <>
                <h3>{national ? tr("Coverage by code part", "Couverture par partie") : tr("Coverage by by-law", "Couverture par règlement")}</h3>
                <p>
                  {national ? tr("Select a part to see its four layers. Counts show accepted layers.", "Choisissez une partie pour voir ses quatre niveaux. Les chiffres indiquent les niveaux validés.") : tr(
                    "Completed blocks have passed all four layers. Select a by-law to see its tasks.",
                    "Un bloc terminé a franchi les quatre niveaux. Choisissez un règlement pour voir ses tâches.",
                  )}
                </p>
                <div className="lawCoverage">
                  {[...laws].map(([law, items]) => {
                    const complete = items.filter((t) =>
                      levels.every((_, i) => status(t, i, evidence) === "done"),
                    ).length;
                    return (
                      <details key={law}>
                        <summary>
                          <span>{law}</span>
                          <b>
                            {!evidence ? "—" : national ? (evidence.gates?.[items[0].id]?.accepted.length ?? 0) + "/4" : complete + "/" + items.length}
                          </b>
                        </summary>
                        {items.map((t) => (
                          <div key={t.id}>
                            {!national && <strong>{t.title}</strong>}
                            <nav>
                              {levels.map((level, i) => {
                                const state = status(t, i, evidence);
                                return (
                                  <a
                                    data-state={state}
                                    key={level}
                                    href={
                                      "/tasks/" +
                                      t.id +
                                      "/?layer=" +
                                      level +
                                      (national ? "&from=nbc" : "&from=city")
                                    }
                                  >
                                    {state === "done"
                                      ? "✓ "
                                      : state === "waiting"
                                        ? "🔒 "
                                        : ""}
                                    {
                                      [
                                        tr("Text", "Texte"),
                                        tr("Rules", "Règles"),
                                        tr("Logic", "Logique"),
                                        tr("Meaning", "Sens"),
                                      ][i]
                                    }
                                  </a>
                                );
                              })}
                            </nav>
                          </div>
                        ))}
                      </details>
                    );
                  })}
                </div>
              </>
            ) : (
              <>
                <h3>{tr("Top municipalities", "Principales municipalités")}</h3>
                {tracked.length ? (
                  <>
                    <p>
                      {tr(
                        "Ranked by blocks completed across all four layers.",
                        "Classement selon les blocs terminés aux quatre niveaux.",
                      )}
                    </p>
                    <div className="places cityCoverage">
                      {citiesByCoverage.map(
                        ({ city, done, active, total, unknown }) => (
                          <a key={city} href={cityPath(city)}>
                            <i
                              className={
                                unknown
                                  ? ""
                                  : done === total
                                    ? "done"
                                    : active || done
                                      ? "progress"
                                      : ""
                              }
                            />
                            <span>{cityName(city)}</span>
                            <small>
                              {unknown
                                ? tr("Unavailable", "Indisponible")
                                : done +
                                  " / " +
                                  total +
                                  tr(" complete", " terminés") +
                                  (active
                                    ? " · " +
                                      active +
                                      tr(" active", " en cours")
                                    : "")}
                            </small>
                          </a>
                        ),
                      )}
                    </div>
                  </>
                ) : (
                  <p>
                    {tr(
                      "No municipalities are tracked in this province yet.",
                      "Aucune municipalité suivie dans cette province pour le moment.",
                    )}
                  </p>
                )}
              </>
            )}
            {available && !national && (
              <a
                className="btn dark"
                href={
                  isCity
                    ? contributionPath(parentOf(slug), slug)
                    : contributionPath(slug)
                }
              >
                {tr("Open Contribute Hub", "Ouvrir l’espace de contribution")} →
              </a>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
