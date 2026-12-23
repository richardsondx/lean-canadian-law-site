"use client";
import Link from "next/link";
import { useState } from "react";
import { useLanguage } from "@/components/LanguageProvider";
import source from "./source.json";
import s from "./comparison.module.css";

function useCopy() {
  const { lang } = useLanguage();
  return (en: string, fr: string) => (lang === "fr" ? fr : en);
}

export function Showcase() {
  const t = useCopy();
  return (
    <Link href="/side-by-side" className={s.banner}>
      <div>
        <small>Semantica · {t("Federal law", "Droit fédéral")}</small>
        <strong>{t("Law side by side", "La loi côte à côte")}</strong>
        {t(
          "What changes after three years on the job? Compare the Canada Labour Code with its Lean model.",
          "Que change la troisième année de service ? Comparez le Code canadien du travail et son modèle Lean.",
        )}
      </div>
      <div className={s.sample}>
        <span>
          35 {t("months", "mois")} → 2 {t("weeks", "semaines")}
        </span>
        <span>
          36 {t("months", "mois")} → 3 {t("weeks", "semaines")}
        </span>
      </div>
      <b>{t("Try the rule", "Tester la règle")} →</b>
    </Link>
  );
}

const thresholds = [3, 36, 48, 60, 72, 84, 96];
const base =
  "https://github.com/richardsondx/lean-canadian-law/blob/" +
  source.revision +
  "/";

export default function Comparison() {
  const { lang } = useLanguage(),
    t = useCopy();
  const [months, setMonths] = useState(36),
    [notice, setNotice] = useState(1),
    [pay, setPay] = useState(1);
  // CaLaw.Labour.minimumWeeks and violation, assuming covered employment.
  const minimum =
    months < 3 ? null : Math.min(8, Math.max(2, Math.floor(months / 12)));
  const total = notice + pay;
  const gap = minimum === null ? null : minimum - total;
  const route = notice && pay ? 2 : pay ? 1 : notice ? 0 : -1;
  const [duty, period] = source[lang].map((text) =>
    text.split(lang === "fr" ? /([a-g]\))/ : /(\([a-g]\))/),
  );
  const weeks = (n: number) =>
    n + " " + (n === 1 ? t("week", "semaine") : t("weeks", "semaines"));
  const labels = [
    t("Written notice", "Préavis écrit"),
    t("Pay in lieu", "Indemnité"),
    t("Both", "Les deux"),
  ];
  function control(
    label: string,
    n: number,
    set: (value: number) => void,
    max: number,
    unit: string,
  ) {
    return (
      <label className={s.control}>
        {label}
        <strong>
          {n} {unit}
        </strong>
        <input
          type="range"
          min="0"
          max={max}
          value={n}
          aria-label={label}
          aria-valuetext={n + " " + unit}
          onChange={(e) => set(+e.target.value)}
        />
      </label>
    );
  }
  return (
    <div className={"wrap " + s.page}>
      <small>
        {t("Federal law", "Droit fédéral")} /{" "}
        {t("Canada Labour Code", "Code canadien du travail")} · § 230
      </small>
      <h1>{t("Law side by side", "La loi côte à côte")}</h1>
      <p>
        {t(
          "Is two weeks enough notice? Move from 35 to 36 months of service, or select a clause to try its threshold.",
          "Deux semaines de préavis suffisent-elles ? Passez de 35 à 36 mois de service ou choisissez un alinéa pour tester son seuil.",
        )}
      </p>
      <div className={s.grid}>
        <section>
          <small>01 / {t("Statute", "Texte législatif")}</small>
          <h2>{t("Law as written", "La loi écrite")}</h2>
          <h3>230(1.1) · {t("Notice period", "Période de préavis")}</h3>
          <div className={s.tiers}>
            {thresholds.map((m, i) => (
              <button
                key={m}
                aria-pressed={minimum === i + 2}
                onClick={() => setMonths(m)}
              >
                {period[1 + i * 2]}{" "}
                {i === 0 ? t("3 mo", "3 mois") : m / 12 + t(" yr", " ans")}
              </button>
            ))}
          </div>
          <blockquote>
            {minimum === null ? (
              t(
                "No listed period starts before three months.",
                "Aucune période indiquée ne commence avant trois mois.",
              )
            ) : (
              <>
                {period[0].split("(1.1)")[1]}{" "}
                <mark>
                  {period[2 * minimum - 3]} {period[2 * minimum - 2]}
                </mark>
              </>
            )}
          </blockquote>
          <h3>230(1) · {t("Employer’s duty", "Obligation de l’employeur")}</h3>
          <div className={s.tiers}>
            {labels.map((label, i) => (
              <button
                key={i}
                aria-pressed={route === i}
                onClick={() => {
                  if (i === route) return;
                  const offer = Math.min(16, Math.max(1, total));
                  setNotice(
                    i === 1 ? 0 : i === 0 ? offer : Math.max(1, offer - 1),
                  );
                  setPay(i === 0 ? 0 : i === 1 ? offer : 1);
                }}
              >
                {duty[1 + i * 2]} {label}
              </button>
            ))}
          </div>
          <blockquote>
            {duty[0].slice(3)}{" "}
            {route < 0 ? (
              "…"
            ) : (
              <mark>
                {duty[1 + route * 2]} {duty[2 + route * 2]}
              </mark>
            )}
          </blockquote>
          <a
            href={t(
              "https://laws-lois.justice.gc.ca/eng/acts/L-2/section-230.html",
              "https://laws-lois.justice.gc.ca/fra/lois/L-2/section-230.html",
            )}
          >
            {t("Read the full section", "Lire l’article au complet")} ↗
          </a>
        </section>
        <section>
          <small>02 / {t("Interactive model", "Modèle interactif")}</small>
          <h2>{t("Law in Lean", "La loi en Lean")}</h2>
          <div className={s.presets}>
            {[35, 36].map((m) => (
              <button key={m} onClick={() => setMonths(m)}>
                {m} {t("months", "mois")}
              </button>
            ))}
            <button
              onClick={() => {
                setMonths(36);
                setNotice(1);
                setPay(1);
              }}
            >
              ↺ {t("Reset", "Réinitialiser")}
            </button>
          </div>
          {control(
            t("Continuous service", "Service continu"),
            months,
            setMonths,
            120,
            t(months === 1 ? "month" : "months", "mois"),
          )}
          {control(
            labels[0],
            notice,
            setNotice,
            16,
            weeks(notice).split(" ")[1],
          )}
          {control(labels[1], pay, setPay, 16, weeks(pay).split(" ")[1])}
          <div
            role="status"
            className={s.result}
            data-short={gap !== null && gap > 0}
          >
            <small>
              {minimum === null
                ? "§ 230(1.1)"
                : "§ 230(1.1)" +
                  period[minimum * 2 - 3] +
                  " → § 230(1)" +
                  (route < 0 ? "" : duty[1 + route * 2])}
            </small>
            <strong>
              {gap === null
                ? t("No matching tier", "Aucun seuil atteint")
                : gap > 0
                  ? t(weeks(gap) + " short", "Il manque " + weeks(gap))
                  : t("Minimum met", "Minimum atteint")}
            </strong>
            {minimum === null
              ? t(
                  "The model gives no minimum below three months.",
                  "Le modèle ne fixe aucun minimum avant trois mois.",
                )
              : t(
                  `${notice} + ${pay} = ${weeks(total)} credited. Minimum of ${weeks(minimum)}.`,
                  `${notice} + ${pay} = ${weeks(total)} reconnues. Minimum de ${weeks(minimum)}.`,
                )}
          </div>
          {gap !== null && gap > 0 && (
            <button onClick={() => setPay(pay + gap)}>
              +{" "}
              {t(
                "Add " + weeks(gap) + " of pay",
                "Ajouter " + weeks(gap) + " d’indemnité",
              )}
            </button>
          )}
        </section>
      </div>
      <p>
        {t(
          "Assume a covered federal termination, valid dated written notice and pay at regular hours and rate. This example checks whole weeks only. It does not assess coverage, exceptions or other duties. Educational use only.",
          "On suppose un licenciement visé par le Code, un préavis écrit valide précisant la date et une indemnité au taux et aux heures habituels. Seules les semaines entières sont évaluées. Le champ d’application, les exceptions et les autres obligations sont exclus. Exemple pédagogique.",
        )}
      </p>
      <details>
        <summary>
          {t(
            "How Semantica connects the text to Lean",
            "Comment Semantica relie le texte à Lean",
          )}
        </summary>
        <p>
          {t(
            "Several clauses can be true at once. At four years, the employee has also completed three. The Semantica interpretation takes the highest completed tier (CLC-230-1.1), then adds notice and pay to test the duty (CLC-230-1).",
            "Après quatre ans de service, le seuil de trois ans est aussi atteint. L’interprétation de Semantica retient le seuil le plus élevé atteint (CLC-230-1.1), puis additionne le préavis et l’indemnité pour vérifier l’obligation (CLC-230-1).",
          )}
        </p>
        <pre>{source.lean}</pre>
        <p>
          {t(
            "Lean proves that these checks match the formal schedule and shortfall definition. This page reproduces the checks in JavaScript. The proof does not establish that the interpretation is legally correct.",
            "Lean prouve que ces tests correspondent au barème et au déficit formalisés. Cette page les reproduit en JavaScript. La preuve ne garantit pas la validité juridique de l’interprétation.",
          )}
        </p>
        <a href={base + "semantic/interpretations/clc-230.json"}>
          {t("Bilingual interpretation", "Interprétation bilingue")} ↗
        </a>{" "}
        ·{" "}
        <a href={base + "CaLaw/Semantics/Labour.lean"}>
          {t("Lean proofs", "Preuves Lean")} ↗
        </a>
      </details>
      <a href={"/research-library/?lang=" + lang}>
        {t(
          "Explore the Federal Law Research Library",
          "Explorer la bibliothèque de recherche en droit fédéral",
        )}{" "}
        →
      </a>
    </div>
  );
}
