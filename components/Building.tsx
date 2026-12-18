"use client";
import Link from "next/link";
import { useState, useEffect } from "react";
import { useCivic } from "./Civic";
import { cityName, Wheel, RegionActivity, LibraryNav } from "./Regions";
import board from "@/data/building.json";
import { cities, unlocked } from "@/lib/building.mjs";
import CopyBox from "./CopyBox";
import { jurName } from "@/lib/i18n";

const { tasks } = board;
const part3 = tasks.find((t) => t.id === "nbc-part3-fire-protection")!;
const codes = tasks.map((t) => t.code);
type Task = (typeof tasks)[number];
const checked = new Set<string>();
function applicable(t: Task, city: string) {
  return (
    !city ||
    t.city === "nbc" ||
    t.city === city ||
    t.scope === cities[city as keyof typeof cities]
  );
}
export default function Building({ library = false }) {
  const { tr, lang, live } = useCivic();
  const [city, setCity] = useState("");
  const [id, setId] = useState("");
  const [query, setQuery] = useState("");
  const title = (t: Task) => (lang === "fr" ? t.titleFr : t.title);
  const place = (t: Task) =>
    t.city === "nbc"
      ? tr("National model", "Modèle national")
      : t.scope === "ontario"
        ? "Ontario"
        : cityName(t.city);
  const status = (t: Task) =>
    ({
      claimed: tr("Claimed", "Réservé"),
      done: tr("Done", "Terminé"),
      inherited: tr("Inherited", "Hérité"),
      untouched: unlocked(t, tasks, checked)
        ? tr("Available", "Disponible")
        : tr("Coming soon", "À venir"),
    })[t.state];
  const layers = [
    tr("National Building Code", "Code national du bâtiment"),
    tr("Provincial codes and city permits", "Codes provinciaux et permis"),
    tr("Zoning", "Zonage"),
    tr("Trees, heritage and energy", "Arbres, patrimoine et énergie"),
    tr("Fees and licensing", "Frais et licences"),
  ];
  const rules = [
    tr(
      "Start with Parts 9 and 3. Both have draft reports. Part 3 needs an independent review.",
      "Les parties 9 et 3 ont un bilan provisoire. Vérifiez la partie 3 de façon indépendante.",
    ),
    tr(
      "Opens after both national tasks are verified.",
      "Après vérification des deux tâches nationales.",
    ),
    tr(
      "Opens city by city after provincial and local building rules are verified.",
      "Après vérification des règles provinciales et locales dans chaque ville.",
    ),
    tr(
      "Opens after zoning is verified for that city.",
      "Après vérification du zonage de la ville.",
    ),
    tr(
      "Opens after the city’s permit conditions are verified.",
      "Après vérification des conditions de permis de la ville.",
    ),
  ];
  const visible = tasks.filter(
    (t) =>
      applicable(t, city) &&
      [
        title(t),
        t.titleFr,
        t.title,
        t.sourceDoc,
        place(t),
        t.id,
        t.code,
        t.city === "ottawa" && t.layer === 3 ? "2026-50" : "",
      ]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  const selected = tasks.find((t) => t.id === id);
  useEffect(() => {
    function restore() {
      const url = new URL(location.href),
        c = url.searchParams.get("city") || "";
      const task = tasks.find((t) => t.id === url.searchParams.get("task"));
      const filter =
        Object.hasOwn(cities, c) && (!task || applicable(task, c)) ? c : "";
      if (c !== filter) {
        url.searchParams.delete("city");
        history.replaceState(null, "", url);
      }
      setCity(filter);
      setId(task?.id || "");
      setQuery("");
    }
    restore();
    window.addEventListener("popstate", restore);
    return () => window.removeEventListener("popstate", restore);
  }, []);
  useEffect(() => {
    if (id) document.getElementById(id)?.focus({ preventScroll: false });
  }, [id]);
  function select(t?: Task, c = city) {
    const url = new URL(location.href);
    if (c) url.searchParams.set("city", c);
    else url.searchParams.delete("city");
    if (t) url.searchParams.set("task", t.id);
    else url.searchParams.delete("task");
    url.hash = t ? t.id : "tasks";
    history.pushState(null, "", url);
    setId(t?.id || "");
    setCity(c);
    if (t) {
      if (!visible.includes(t)) setQuery("");
      requestAnimationFrame(() =>
        document.getElementById(t.id)?.scrollIntoView({ block: "start" }),
      );
    }
  }
  const province = live.jurisdictions.find(
    (j) => j.slug === cities[city as keyof typeof cities],
  );
  const rays = tasks.map((t, i) => ({
    key: codes[i],
    label: place(t) + " · " + title(t) + " · " + status(t),
    on: [
      true,
      t.state === "claimed",
      t.state === "done",
      t.state === "inherited",
    ],
  }));
  return (
    <div className="wrap">
      {library && <LibraryNav scope="municipal" />}
      {library ? (
        <div className="regionIntro">
          <p className="kicker">{tr("Law Library", "Bibliothèque")}</p>
          <h1>{tr("Municipal sources", "Sources municipales")}</h1>
          <p>
            {tr(
              "Browse the planned sources and related code tasks. The index contains draft references. Check the edition and effective date with the issuing authority.",
              "Consultez les références provisoires et les tâches associées. Vérifiez l’édition et la date auprès de l’autorité compétente.",
            )}
          </p>
        </div>
      ) : (
        <>
          <section className="regionHero">
            <div>
              <p className="kicker">
                {tr(
                  "Build Canada · Community challenge",
                  "Build Canada · Défi collectif",
                )}
              </p>
              <h1>
                {tr("Municipal building codes", "Codes du bâtiment municipaux")}
              </h1>
              <p>
                {tr(
                  "Can a computer check a building plan? Start with the national model, then compare provincial codes and local by-laws across six cities.",
                  "Un ordinateur peut-il vérifier un plan ? Comparez le modèle national aux codes provinciaux et aux règlements de six villes.",
                )}
              </p>
              <div className="cta-row">
                <button className="btn" onClick={() => select(part3)}>
                  {tr("Review Part 3", "Vérifier la partie 3")} →
                </button>
                <a className="btn secondary" href="#tasks">
                  {tr("All tasks", "Toutes les tâches")}
                </a>
              </div>
              <p className="regionNote">
                {tr(
                  "Preview · Statuses come from the draft board. Claims and scores are offline.",
                  "Aperçu · États provisoires. Réservations et points désactivés.",
                )}
              </p>
              <Link href="/library/municipal/">
                {tr("Browse source index", "Consulter les sources")} →
              </Link>
            </div>
            <Wheel
              rays={rays}
              count={tasks.length}
              labels={[
                tr("Listed", "Inscrit"),
                tr("Claimed", "Réservé"),
                tr("Done", "Terminé"),
                tr("Inherited", "Hérité"),
              ]}
              unit={tr("TASKS", "TÂCHES")}
              selected={selected ? codes[tasks.indexOf(selected)] : ""}
              choose={(k) => select(tasks[codes.indexOf(k)], "")}
            />
          </section>
          <RegionActivity scope="municipal" />
          <details className="reviewRules">
            <summary>
              {tr("How a task gets verified", "Comment vérifier une tâche")}
            </summary>
            <p>
              {tr(
                "First, confirm the edition, permissions and local adoption. Extract tables and numbers with software and record where every value came from.",
                "Confirmez l’édition, les autorisations et l’adoption locale. Extrayez les tableaux et les nombres par programme et consignez la source de chaque valeur.",
              )}
            </p>
            <p>
              {tr(
                "Two independent model families must agree. A third checks their reading against the source before anyone writes Lean. A reviewer then checks the proof, exceptions and boundary cases.",
                "Deux familles de modèles doivent s’accorder. Une troisième vérifie leur lecture avant la rédaction en Lean. Une personne vérifie ensuite la preuve, les exceptions et les cas limites.",
              )}
            </p>
            <a href="/municipal.txt">
              {tr("Read the agent brief", "Consulter les consignes de l’agent")}{" "}
              ↗
            </a>
          </details>
        </>
      )}
      <section id="tasks" className="taskShelf">
        <p className="kicker">
          {library
            ? tr("Source index", "Index des sources")
            : tr("Contribution desk", "Contributions")}
        </p>
        <h2>
          {library
            ? tr("Find a source", "Trouver une source")
            : tr("Choose a task", "Choisir une tâche")}
        </h2>
        <div className="regionNav">
          <button
            aria-pressed={!city}
            onClick={() => select(undefined, "")}
            data-all="true"
          >
            {tr("All cities", "Toutes les villes")}
          </button>
          {Object.keys(cities).map((c) => (
            <button
              key={c}
              aria-pressed={city === c}
              onClick={() => select(undefined, c)}
            >
              {cityName(c)}
            </button>
          ))}
        </div>
        {province && (
          <p>
            <Link href={"/jurisdictions/" + province.slug + "/"}>
              {jurName(province.slug, province.name, lang)} →
            </Link>{" "}
            ·{" "}
            {tr(
              "Includes shared prerequisites. Missing local reviews keep zoning locked.",
              "Prérequis communs inclus. Les vérifications locales manquantes bloquent le zonage.",
            )}
          </p>
        )}
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label={tr("Search tasks", "Rechercher une tâche")}
          placeholder={tr(
            "Search by title, by-law or city",
            "Titre, règlement ou ville",
          )}
        />
        <span aria-live="polite">
          {visible.length} / {tasks.length}
        </span>
        {!visible.length && (
          <p>
            {tr("No matching tasks.", "Aucune tâche correspondante.")}{" "}
            <button onClick={() => setQuery("")}>
              {tr("Clear search", "Effacer")}
            </button>
          </p>
        )}
        {layers.map((name, i) => {
          const group = visible.filter((t) => t.layer === i + 1);
          if (!group.length) return null;
          return (
            <section key={name} className="codeLayer">
              <div>
                <p className="kicker">
                  {tr("Layer", "Niveau")} 0{i + 1} ·{" "}
                  {i
                    ? tr("Coming soon", "À venir")
                    : tr("Review", "Vérification")}
                </p>
                <h3>{name}</h3>
                <p>{rules[i]}</p>
              </div>
              <div>
                {group.map((t) => {
                  const expanded = id === t.id;
                  const person = t.holder && (
                    <span className="codePerson">
                      <img
                        width="24"
                        height="24"
                        alt=""
                        src={"https://github.com/" + t.holder + ".png?size=48"}
                      />
                      @{t.holder}
                    </span>
                  );
                  return (
                    <article
                      key={t.id}
                      className="codeTask"
                      data-open={expanded}
                    >
                      <button
                        id={t.id}
                        aria-expanded={expanded}
                        onClick={() =>
                          expanded ? select(undefined, city) : select(t)
                        }
                      >
                        <span>
                          <small>
                            {place(t)} · {t.code}
                          </small>
                          <strong>{library ? t.sourceDoc : title(t)}</strong>
                          {person}
                        </span>
                        <span className="taskState" data-status={t.state}>
                          {status(t)}
                        </span>
                        <b>{expanded ? "−" : "+"}</b>
                      </button>
                      {expanded && (
                        <div className="codeDetail">
                          <p>
                            <strong>{library ? title(t) : t.sourceDoc}</strong>
                          </p>
                          <p>{lang === "fr" ? t.briefFr : t.brief}</p>
                          <p>
                            {tr("Planned repository", "Dépôt prévu")} ·{" "}
                            <code>{t.repo}</code>
                          </p>
                          {t.id === "ott-zoning-2008-250" && (
                            <p>
                              {tr(
                                "Check the transition to 2026-50, application date and appeals before using 2008-250.",
                                "Vérifiez la transition au règlement 2026-50, la date de la demande et les appels avant d’utiliser 2008-250.",
                              )}
                            </p>
                          )}
                          <p>
                            <a href={t.issuerUrl}>
                              {t.city === "montreal"
                                ? tr(
                                    "Borough example · Ville-Marie",
                                    "Exemple d’arrondissement · Ville-Marie",
                                  )
                                : tr(
                                    "Issuer’s reference",
                                    "Référence officielle",
                                  )}{" "}
                              ↗
                            </a>
                          </p>
                          {person && (
                            <a href={"https://github.com/" + t.holder}>
                              {person}
                            </a>
                          )}
                          <p>
                            {tr(
                              "Draft record · Source edition and proof unverified.",
                              "Fiche provisoire · Édition et preuve non vérifiées.",
                            )}
                          </p>
                          {library ? (
                            <Link
                              href={"/municipal/?task=" + t.id + "#" + t.id}
                            >
                              {tr("View task", "Voir la tâche")} →
                            </Link>
                          ) : i === 0 ? (
                            <CopyBox
                              label={tr(
                                "Independent review · Paste into your agent",
                                "Vérification indépendante · À copier dans votre agent",
                              )}
                              text={tr(
                                `Review ${t.id} locally. ${t.sourceDoc}. Confirm permission, edition, clause and effective date before reading. Stop if missing. Compare the source with the proposed scope: ${t.brief} Flag exceptions, units and conflicting readings. Return citations and questions only. Do not claim, write Lean, publish or contact anyone.`,
                                `Vérifiez localement ${t.id} · ${t.sourceDoc}. Confirmez les droits, l’édition, la disposition et la date avant lecture. Sinon, arrêtez. Comparez la source à cet objectif · ${t.briefFr} Relevez les exceptions, les unités et les divergences. Retournez seulement des références et questions. Ne réservez rien, ne rédigez pas de Lean et ne publiez rien.`,
                              )}
                            />
                          ) : (
                            <>
                              <p>{rules[i]}</p>
                              <button
                                className="regionBack"
                                onClick={() => select(part3)}
                              >
                                {tr(
                                  "Review the national model",
                                  "Vérifier le modèle national",
                                )}{" "}
                                ↑
                              </button>
                            </>
                          )}
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            </section>
          );
        })}
      </section>
    </div>
  );
}
