"use client";

import { useEffect, useState } from "react";
import { useCivic } from "./Civic";
import snapshot from "@/data/semantic-coverage.json";

const repo = "https://github.com/richardsondx/lean-canadian-law";
const manifest = `${repo}/blob/main/semantic/coverage.json`;

export function useSemanticCoverage() {
  const [coverage, setCoverage] = useState(snapshot);

  useEffect(() => {
    const controller = new AbortController();
    fetch("https://raw.githubusercontent.com/richardsondx/lean-canadian-law/main/semantic/coverage.json", {
      signal: controller.signal,
    })
      .then((response) => response.ok ? response.json() : null)
      .then((data: typeof snapshot | null) => {
        if (
          data?.schema === snapshot.schema &&
          Array.isArray(data.blocks) &&
          Number.isInteger(data.totals?.eligible_rules) &&
          Number.isInteger(data.totals?.verified_at_declared_scope)
        ) setCoverage(data);
      })
      .catch(() => { /* Keep the bundled coverage when the live source is unavailable. */ });
    return () => controller.abort();
  }, []);

  return coverage;
}

const pilots = [
  {
    id: "ita-cwb",
    provision: ["Income Tax Act · s. 122.7(2)", "Loi de l’impôt sur le revenu · par. 122.7(2)"],
    title: ["Canada Workers Benefit", "Allocation canadienne pour les travailleurs"],
    scope: ["Calculates the benefit amount for a single claimant.", "Calcule le montant de l’allocation pour une personne seule."],
    report: "ita-cwb",
  },
  {
    id: "oas-pension",
    provision: ["Old Age Security Act · s. 7(3)", "Loi sur la sécurité de la vieillesse · par. 7(3)"],
    title: ["Old Age Security pension floor", "Plancher de la pension de la Sécurité de la vieillesse"],
    scope: ["Uses the higher of the indexed and previous full pension amounts.", "Retient le plus élevé du montant indexé et du montant précédent de la pleine pension."],
    report: "oas-rebind",
  },
  {
    id: "cc-homicide-causation",
    provision: ["Criminal Code · s. 222(1)", "Code criminel · par. 222(1)"],
    title: ["Homicide and causation", "Homicide et lien de causalité"],
    scope: ["Starts from a declared fact about whether the person caused the death.", "Part d’un fait déclaré indiquant si la personne a causé la mort."],
    report: "cc-homicide-causation",
  },
] as const;

export default function SemanticaCoverage() {
  const { tr, lang } = useCivic();
  const coverage = useSemanticCoverage();
  const { verified_at_declared_scope: verified, eligible_rules: total } = coverage.totals;
  const i = lang === "fr" ? 1 : 0;

  return (
    <section className="block semanticCoverage" id="semantica" aria-labelledby="semantica-title">
      <div className="semanticHeading">
        <div>
          <h2 id="semantica-title">{tr("Semantica coverage", "Couverture de Semantica")}</h2>
          <p>{tr(
            "For these provisions, Semantica checks whether the Lean code matches a specific interpretation of the English and French statutory text.",
            "Pour ces dispositions, Semantica vérifie si le code Lean correspond à une interprétation précise du texte législatif français et anglais.",
          )}</p>
        </div>
        <div className="semanticMeter">
          <div><strong>{verified}/{total}</strong> {tr("pilot targets verified", "cibles pilotes vérifiées")}</div>
          <progress aria-label={tr("Pilot targets verified", "Cibles pilotes vérifiées")} value={verified} max={total || 1} />
        </div>
      </div>
      <ul className="semanticPilots">
        {pilots.map((pilot) => {
          const block = coverage.blocks.find(({ block }) => block === pilot.id);
          const checked = block?.verified_at_declared_scope === 1;
          return (
            <li key={pilot.id}>
              <span className={`semanticStatus ${checked ? "semanticVerified" : ""}`}>
                {checked
                  ? tr("✓ Verified", "✓ Vérifié")
                  : block?.unbound
                    ? tr("Awaiting Lean proof", "Preuve Lean en attente")
                    : tr("Verification pending", "Vérification en attente")}
              </span>
              <p className="semanticProvision">{pilot.provision[i]}</p>
              <h3>{pilot.title[i]}</h3>
              <p>{pilot.scope[i]}</p>
              <a href={`${repo}/blob/main/semantic/reports/${pilot.report}.md`}>{tr("Pilot report", "Rapport du projet pilote")} ↗</a>
            </li>
          );
        })}
      </ul>
      <a href={manifest}>{tr("See the coverage record", "Consulter le relevé de couverture")} ↗</a>
    </section>
  );
}
