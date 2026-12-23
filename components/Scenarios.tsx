"use client";
import { useState } from "react";
import { useLanguage } from "./LanguageProvider";
import CoverageExample from "./CoverageExample";
import { coverageExamples } from "@/lib/coverage-content";

export const featuredLabs: Record<string, string[]> = {
  "ita-cwb": [
    "Canada Workers Benefit",
    "Allocation canadienne pour les travailleurs",
    "CWB-122.7-2-single",
    "122.7(2)",
  ],
  "ita-ccb": [
    "Child benefit exclusions",
    "Allocation pour enfants",
    "ITA-122.6-AI",
    "122.6",
  ],
  "ei-regular-benefits": [
    "EI qualifying hours",
    "Heures d’assurance-emploi",
    "EIA-7-2",
    "7(2)",
  ],
  "oas-pension-eligibility-amount": [
    "Old Age Security floor",
    "Plancher de la Sécurité de la vieillesse",
    "OASP-7-3",
    "7(3)",
  ],
  "eta-charging-place-of-supply": [
    "GST/HST delivery map",
    "TPS/TVH et livraison",
    "ETA-165-1",
    "165",
  ],
  "cpp-retirement": [
    "CPP pension components",
    "Composantes du RPC",
    "CPP-46-1",
    "46(1)",
  ],
  "csfa-repayment": [
    "Student loan interest",
    "Intérêts du prêt étudiant",
    "CSFA-7-1",
    "7",
  ],
  "bia-surplus-income": [
    "Bankruptcy surplus income",
    "Revenu excédentaire",
    "BIA-68-2-SI",
    "68(2)",
  ],
  "ita-capital-gains-core": [
    "Capital gain breakdown",
    "Détail du gain en capital",
    "ITA-40-1A",
    "40(1)",
  ],
  "pilot-cc": [
    "What counts as a motor vehicle?",
    "Qu’est-ce qu’un véhicule à moteur ?",
    "CC-2-MV",
    "2",
  ],
  "ita-anti-avoidance": [
    "Tax avoidance and judgment",
    "Évitement fiscal et jugement",
    "ITA-245-4",
    "245(4)",
  ],
};
export const labs = { ...featuredLabs, ...coverageExamples };
export default function Scenarios({ id }: { id: string }) {
  const { lang } = useLanguage(),
    t = (a: string, b: string) => (lang === "fr" ? b : a);
  const [inputs, set] = useState<Record<string, number>>({});
  const money = (v: number) =>
    v.toLocaleString(lang + "-CA", { style: "currency", currency: "CAD" });
  const controls: React.ReactNode[] = [];
  function slider(
    name: string,
    value: number,
    max: number,
    step: number,
    unit = "$",
    min = 0,
  ) {
    const v = inputs[name] ?? value;
    controls.push(
      <label key={name}>
        {name}
        <b>{unit === "$" ? money(v) : v + unit}</b>
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={v}
          onChange={(e) => set({ ...inputs, [name]: Number(e.target.value) })}
        />
      </label>,
    );
    return v;
  }
  function choices(title: string, labels: string[], initial = 0) {
    const v = inputs[title] ?? initial;
    controls.push(
      <div key={title}>
        {title}
        <div className="choices">
          {labels.map((l, i) => (
            <button
              key={l}
              aria-pressed={i === v}
              onClick={() => set({ ...inputs, [title]: i })}
            >
              {l}
            </button>
          ))}
        </div>
      </div>,
    );
    return v;
  }
  const yes = [t("No", "Non"), t("Yes", "Oui")];
  let breakdown: React.ReactNode;
  let title = "",
    note = "",
    source = "",
    values: string[][] = [];
  switch (id) {
    case "ita-cwb": {
      title = t(
        "How much can an outdated tax table change?",
        "Quel est l’effet d’un seuil périmé ?",
      );
      const w = slider(
          t("Working income", "Revenu de travail"),
          8500,
          30000,
          100,
        ),
        n = slider(
          t("Adjusted net income", "Revenu net rajusté"),
          23500,
          45000,
          100,
        );
      const weeks = slider(
          t(
            "Full-time weeks at a designated school",
            "Semaines à temps plein dans un établissement agréé",
          ),
          0,
          52,
          1,
          "",
        ),
        dep = choices(
          t("Eligible dependant", "Personne à charge admissible"),
          yes,
        );
      const cap = dep ? 2403 : 1395,
        floor = dep ? 26177 : 22944,
        base = Math.min(cap, 0.27 * Math.max(0, w - 3000)),
        calc = (f: number) => Math.max(0, base - 0.15 * Math.max(0, n - f));
      const excluded = weeks > 13 && !dep;
      values = excluded
        ? [
            [
              t("Student exclusion", "Exclusion étudiante"),
              t("Applies", "Applicable"),
            ],
            [t("Benefit in this example", "Crédit illustré"), money(0)],
          ]
        : [
            [
              t("Base threshold", "Seuil de base") + " · " + money(floor),
              money(calc(floor)),
            ],
            [
              t("Test threshold +$2,000", "Seuil testé +2 000 $"),
              money(calc(floor + 2000)),
            ],
          ];
      note = excluded
        ? t(
            "More than 13 weeks triggers the student exclusion. Add an eligible dependant to see the exception.",
            "Plus de 13 semaines déclenchent l’exclusion. Ajoutez une personne à charge pour voir l’exception.",
          )
        : t(
            "Single worker, all other criteria assumed. The base formula phases in at 27% above $3,000 and falls by 15% above the threshold. The test differs by ",
            "Personne seule, autres conditions remplies. Le taux de 27 % au-delà de 3 000 $ est réduit de 15 % au-delà du seuil. Écart de ",
          ) +
          money(calc(floor + 2000) - calc(floor)) +
          t(
            ". Unindexed statutory example, not a filing estimate.",
            ". Exemple légal non indexé, sans estimation de déclaration.",
          );
      break;
    }
    case "ita-ccb": {
      title = t(
        "Which income belongs in the calculation?",
        "Quel revenu inclure dans le calcul ?",
      );
      const net = slider(
        t(
          "Family net income including benefits",
          "Revenu familial incluant les prestations",
        ),
        48000,
        81000,
        500,
        "$",
        20000,
      );
      const rd = slider(
          t("RDSP income included", "Revenu du REEI inclus"),
          6000,
          12000,
          100,
        ),
        uc = slider(t("UCCB included", "PUGE incluse"), 2400, 5000, 100);
      const age = choices(t("One child", "Un enfant"), [
        t("Under 6", "Moins de 6 ans"),
        "6–17",
      ]);
      const pay = (v: number) =>
        (age ? 6748 : 7997) - Math.max(0, v - 37487) * 0.07;
      values = [
        [t("Using net income alone", "Revenu net seul"), money(pay(net))],
        [t("After exclusions", "Après exclusions"), money(pay(net - rd - uc))],
      ];
      const adjusted = net - rd - uc;
      const excess = Math.max(0, adjusted - 37487);
      breakdown = (
        <div className="calculation">
          <strong>
            {t("How § 122.6 changes the result", "Effet de l’article 122.6")}
          </strong>
          {[
            [t("Family net income", "Revenu familial net"), money(net)],
            ["− " + t("RDSP", "REEI") + " · § 56(1)(q.1)", money(rd)],
            ["− " + t("UCCB", "PUGE") + " · § 56(6)", money(uc)],
            [t("Adjusted income", "Revenu rajusté"), money(adjusted)],
          ].map(([l, v]) => (
            <div key={l}>
              <span>{l}</span>
              <b>{v}</b>
            </div>
          ))}
          <p>
            {excess
              ? t(
                  "Only the amount above $37,487 reduces this benefit.",
                  "Seule la part au-dessus de 37 487 $ réduit cette allocation.",
                ) +
                " " +
                money(excess) +
                " × 7% = " +
                money(excess * 0.07)
              : t(
                  "Adjusted income is at or below $37,487. Further exclusions have no effect on the benefit.",
                  "Le revenu rajusté ne dépasse pas 37 487 $. Les autres exclusions ne changent pas la prestation.",
                )}
          </p>
          <small>
            {t(
              "This example applies two exclusions. The browser calculates the estimate using the CRA worksheet. It does not run a Lean proof.",
              "Cet exemple applique deux exclusions. Le navigateur utilise la feuille de calcul de l’ARC sans exécuter de preuve Lean.",
            )}
          </small>
        </div>
      );
      note =
        t("Adjusted income", "Revenu rajusté") +
        " " +
        money(net - rd - uc) +
        " · " +
        t("Annual difference", "Écart annuel") +
        " " +
        money(pay(net - rd - uc) - pay(net)) +
        t(
          ". July 2025–June 2026 illustration, full custody, no other adjustments.",
          ". Exemple de juillet 2025 à juin 2026, garde exclusive, sans autre rajustement.",
        );
      source =
        "https://www.canada.ca/content/dam/cra-arc/serv-info/benefits/ccb24byclc-e.pdf";
      break;
    }
    case "ei-regular-benefits": {
      title = t(
        "Can the same hours qualify in another region?",
        "Les mêmes heures suffisent-elles ailleurs ?",
      );
      const rate = slider(
          t("Regional unemployment", "Chômage régional"),
          8,
          16,
          0.1,
          "%",
          4,
        ),
        h = slider(t("Insurable hours", "Heures assurables"), 610, 900, 5, "");
      const req = Math.max(420, 700 - 35 * Math.max(0, Math.ceil(rate) - 6));
      values = [
        [t("Hours required", "Heures requises"), String(req)],
        [
          h >= req
            ? t("Hours above minimum", "Heures au-delà du minimum")
            : t("Hours still needed", "Heures manquantes"),
          String(Math.abs(h - req)),
        ],
      ];
      note = t(
        "Compare 8% with 8.1%. The table moves in 35-hour steps. This tests hours only, assuming the ordinary qualifying period and no violation.",
        "Comparez 8 % et 8,1 %. Le seuil varie de 35 heures. Seules les heures sont testées pour une période ordinaire sans violation.",
      );
      break;
    }
    case "oas-pension-eligibility-amount": {
      title = t(
        "What if prices fall this quarter?",
        "Et si les prix baissent ce trimestre ?",
      );
      const a = slider(
          t(
            "Previous full monthly pension",
            "Pension mensuelle intégrale précédente",
          ),
          750,
          1000,
          5,
        ),
        b = slider(
          t("Change in applicable CPI ratio", "Variation du rapport des IPC"),
          -2,
          6,
          0.1,
          "%",
          -6,
        ),
        newPay = a * (1 + b / 100);
      values = [
        [t("Index alone", "Indice seul"), money(newPay)],
        [
          t("With the pension floor", "Avec le plancher"),
          money(Math.max(a, newPay)),
        ],
      ];
      note = t(
        "The full pension cannot drop below the previous quarter’s amount. This isolates that protection using an assumed index ratio.",
        "La pension intégrale ne peut descendre sous le montant du trimestre précédent. Le rapport des indices est hypothétique.",
      );
      break;
    }
    case "eta-charging-place-of-supply": {
      title = t(
        "Does the delivery address change the invoice?",
        "Le lieu de livraison change-t-il la facture ?",
      );
      const price = slider(t("Before tax", "Avant taxes"), 1200, 10000, 25),
        place = choices(
          t("Supplier delivers to", "Livraison par le fournisseur"),
          ["Alberta", "Ontario"],
          1,
        ),
        zero = choices(t("Supply", "Fourniture"), [
          t("Standard", "Ordinaire"),
          t("Zero-rated", "Détaxée"),
        ]);
      const rate = zero ? 0 : place ? 13 : 5;
      values = [
        [t("Tax", "Taxe") + " · " + rate + "%", money((price * rate) / 100)],
        [t("Invoice total", "Facture totale"), money(price * (1 + rate / 100))],
      ];
      note = t(
        "A registered Alberta seller ships ordinary goods directly to the buyer. Destination determines GST/HST here. Special supplies and services have separate rules.",
        "Un vendeur inscrit en Alberta expédie un bien directement à l’acheteur. La destination détermine ici la TPS/TVH. D’autres règles visent les services.",
      );
      source =
        "https://www.canada.ca/en/revenue-agency/services/tax/businesses/topics/gst-hst-businesses/charge-collect-place-supply.html";
      break;
    }
    case "cpp-retirement": {
      title = t(
        "How do the three earnings layers add up?",
        "Comment les trois composantes s’additionnent-elles ?",
      );
      const a = slider(
          t(
            "Average monthly pensionable earnings",
            "Moyenne mensuelle des gains ouvrant droit à pension",
          ),
          3000,
          6000,
          50,
        ),
        b = slider(
          t(
            "First additional monthly earnings",
            "Premiers gains mensuels supplémentaires",
          ),
          800,
          6000,
          50,
        ),
        c = slider(
          t(
            "Second additional monthly earnings",
            "Deuxièmes gains mensuels supplémentaires",
          ),
          150,
          1000,
          10,
        );
      values = [
        ["25%", money(0.25 * a)],
        ["+ 8.33% + 33.33%", money(0.25 * a + 0.0833 * b + 0.3333 * c)],
      ];
      note = t(
        "Monthly base before adjustments. Inputs are the three separately calculated pensionable averages, not your paycheque.",
        "Base mensuelle avant rajustements. Utilisez les trois moyennes calculées séparément, et non le salaire brut.",
      );
      break;
    }
    case "csfa-repayment": {
      title = t(
        "What happened to interest on April 1, 2023?",
        "Qu’est devenu l’intérêt le 1er avril 2023 ?",
      );
      const p = slider(
          t("Federal principal", "Capital fédéral"),
          18000,
          50000,
          500,
        ),
        i = slider(
          t(
            "Unpaid interest accrued before April 2023",
            "Intérêts impayés avant avril 2023",
          ),
          430,
          2000,
          10,
        ),
        paid = slider(
          t("Payments since then", "Paiements depuis"),
          500,
          20000,
          100,
        );
      values = [
        [t("New interest", "Nouveaux intérêts"), money(0)],
        [
          t("Remaining balance", "Solde restant"),
          money(Math.max(0, p + i - paid)),
        ],
      ];
      note = t(
        "The change stopped new federal interest. It did not erase interest already owed. Provincial loans are outside this example.",
        "La mesure a arrêté les nouveaux intérêts fédéraux sans effacer les intérêts antérieurs. Les prêts provinciaux sont exclus.",
      );
      break;
    }
    case "bia-surplus-income": {
      title = t(
        "What portion exceeds the living standard?",
        "Quelle part excède le niveau de vie retenu ?",
      );
      const income = slider(
          t("Assessed total income", "Revenu total évalué"),
          3800,
          8000,
          50,
        ),
        standard = slider(
          t(
            "Assumed necessary living amount",
            "Montant nécessaire hypothétique",
          ),
          3000,
          7000,
          50,
        );
      values = [
        [
          t("Within standard", "Sous le seuil"),
          money(Math.min(income, standard)),
        ],
        [t("Surplus", "Excédent"), money(Math.max(0, income - standard))],
      ];
      note = t(
        "This illustrates the definition only. The trustee applies the relevant directive and household circumstances to determine payments.",
        "Seule la définition est illustrée. Le syndic tient compte des directives et du ménage pour établir les versements.",
      );
      break;
    }
    case "ita-capital-gains-core": {
      title = t(
        "Which selling costs change the gain?",
        "Quels frais changent le gain ?",
      );
      const sale = slider(
          t("Sale proceeds", "Produit de disposition"),
          60000,
          150000,
          500,
        ),
        cost = slider(
          t("Adjusted cost base", "Prix de base rajusté"),
          44000,
          150000,
          500,
        ),
        fees = slider(
          t("Eligible selling expenses", "Frais de vente admissibles"),
          2000,
          10000,
          100,
        );
      values = [
        [t("Before expenses", "Avant frais"), money(sale - cost)],
        [t("After expenses", "Après frais"), money(sale - cost - fees)],
      ];
      note = t(
        "A simple sale before reserves, exemptions and loss restrictions. A negative balance needs a separate loss review.",
        "Vente simple avant réserves, exonérations et restrictions. Un solde négatif exige un examen distinct.",
      );
      break;
    }
    case "pilot-cc": {
      title = t(
        "Which vehicles fit the definition in section 2?",
        "Quels véhicules répondent à la définition de l’article 2 ?",
      );
      const p = choices(
        t("Example vehicle", "Exemple"),
        [
          t("Pedal bicycle", "Vélo classique"),
          t("Electric car", "Auto électrique"),
          t("Train", "Train"),
        ],
        1,
      );
      values = [
        [
          t("Propulsion", "Propulsion"),
          [
            t("Muscle", "Musculaire"),
            t("Motor", "Moteur"),
            t("Motor", "Moteur"),
          ][p],
        ],
        [t("Within definition", "Dans la définition"), yes[+(p === 1)]],
      ];
      note = [
        t(
          "Muscular power alone falls outside this definition.",
          "La force musculaire seule est exclue.",
        ),
        t(
          "A motor propels the car and it is not railway equipment.",
          "Un moteur propulse la voiture et elle ne fait pas partie du matériel ferroviaire.",
        ),
        t(
          "The railway exception changes the result even though a motor supplies power.",
          "L’exception ferroviaire change le résultat malgré la motorisation.",
        ),
      ][p];
      break;
    }
    case "ita-anti-avoidance": {
      title = t(
        "When can a tax benefit be denied?",
        "Quand un avantage fiscal peut-il être refusé ?",
      );
      const benefit = slider(
          t("Tax benefit at issue", "Avantage fiscal en jeu"),
          20000,
          100000,
          1000,
        ),
        a = choices(
          t(
            "Assume an avoidance transaction?",
            "Supposer une opération d’évitement ?",
          ),
          yes,
          1,
        ),
        b = choices(t("Finding of misuse or abuse", "Conclusion d’abus"), [
          t("Undecided", "Indéterminée"),
          ...yes,
        ]);
      values = [
        [t("At issue", "En jeu"), money(benefit)],
        [
          t("Section 245", "Article 245"),
          !a || !benefit || b === 1
            ? t("Test not met", "Critère non rempli")
            : b === 2
              ? t("Denial applies", "Refus applicable")
              : t("Needs judgment", "À trancher"),
        ],
      ];
      note = t(
        "Assume the legal findings above. A tax saving alone does not decide misuse or abuse. A reviewer must examine the purpose of the provisions and the transaction.",
        "Les conclusions sont hypothétiques. Une économie fiscale seule ne détermine pas l’abus. Il faut examiner l’objet des dispositions et l’opération.",
      );
      break;
    }
    default:
      return labs[id] ? <CoverageExample id={id} /> : null;
  }
  return (
    <section className="lab">
      <small>
        § {labs[id][3]} · {t("Interactive example", "Exemple interactif")}
      </small>
      <h3>{title}</h3>
      <div className="inputs">{controls}</div>
      <div className="answers" aria-live="polite">
        {values.map(([l, v]) => (
          <div key={l}>
            {l}
            <strong>{v}</strong>
          </div>
        ))}
      </div>
      {breakdown}
      <p>{note}</p>
      <div className="choices">
        <button onClick={() => set({})}>
          {t("Reset example", "Réinitialiser")}
        </button>
        {source && <a href={source}>CRA / ARC ↗</a>}
      </div>
    </section>
  );
}
