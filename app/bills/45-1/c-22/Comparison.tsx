"use client";
import { Share, proposal as amendments, record } from "../../Tools";
import { useLanguage } from "@/components/LanguageProvider";
import changes from "./changes.json";
import s from "./bill.module.css";

export const names = [
  "subscriber",
  "consultation",
  "disclosure",
  "reporting",
  "proportionality",
];
export default function Comparison({
  bill,
  senate,
  selected,
  input,
  choose,
  set,
}: {
  bill: string;
  senate: string;
  selected: number;
  input: number;
  choose: (n: number) => void;
  set: (n: number) => void;
}) {
  const { lang } = useLanguage();
  const tr = (en: string, fr: string) => (lang === "fr" ? fr : en);

  const cases = [
    {
      label: tr("Subscriber details", "Abonnés"),
      title: tr(
        "Would the form ask for my address?",
        "Le formulaire demanderait-il mon adresse ?",
      ),
      facts: tr(
        "Your provider has your name and address. Both relate to the account. What did the judge specify?",
        "Votre fournisseur détient votre nom et votre adresse. Les deux sont liés au compte. Qu’a précisé le juge ?",
      ),
      options: [
        tr("Name only", "Nom seul"),
        tr("Name and address", "Nom et adresse"),
      ],
      yes: tr("Name + address", "Nom et adresse"),
      no: tr("Name only", "Nom seul"),
      note: input
        ? tr(
            "Both fields appear in every version because the judge specified both.",
            "Les deux champs figurent dans chaque version puisque le juge les a précisés.",
          )
        : tr(
            "The June form called for all related details. The proposed Code already limited the order to specified information. The amendment fixes that mismatch. The old form alone gave no extra authority.",
            "Le formulaire de juin visait tous les renseignements liés au compte. Le Code proposé limitait déjà l’ordonnance aux renseignements précisés. L’amendement corrige cet écart. L’ancien formulaire seul ne conférait aucun pouvoir supplémentaire.",
          ),
      cite: "1–2 · cl. 24–25 · 5.004 / 5.0052 · § 487.0142(1)(a)",
    },
    {
      label: tr("Technical review", "Examen technique"),
      title: tr(
        "Must the Minister consult an advisory committee?",
        "Le ministre doit-il consulter un comité consultatif ?",
      ),
      facts: tr(
        "A provider is concerned about a proposed ministerial order. Does it request consultation before the order is made?",
        "Un fournisseur s’inquiète d’un projet d’arrêté ministériel. Demande-t-il une consultation avant la prise de l’arrêté ?",
      ),
      options: [
        tr("No request", "Aucune demande"),
        tr("Consultation requested", "Consultation demandée"),
      ],
      yes: tr("Must consult", "Obligatoire"),
      no: tr("No duty here", "Aucune obligation ici"),
      note: tr(
        "Under the agreed text, the Minister can initiate consultation. A provider’s request makes it mandatory for this order. If the order follows consultation, the Commissioner must receive the material. The committee has no veto here.",
        "Selon le texte convenu, le ministre peut lancer la consultation. La demande du fournisseur la rend obligatoire pour cet arrêté. Si l’arrêté suit la consultation, le commissaire doit recevoir le dossier. Le comité n’a pas de veto ici.",
      ),
      cite: "4(d)(vi) · cl. 41 · § 8.1",
    },
    {
      label: tr("Disclosure", "Divulgation"),
      title: tr(
        "Must the order say what can be disclosed?",
        "L’arrêté doit-il préciser ce qui peut être divulgué ?",
      ),
      facts: tr(
        "Before issuing an order, the Minister weighs the public interest against confidentiality. Is disclosure considered appropriate?",
        "Avant de prendre un arrêté, le ministre soupèse l’intérêt public et la confidentialité. Juge-t-il la divulgation appropriée ?",
      ),
      options: [tr("No", "Non"), tr("Yes", "Oui")],
      yes: tr("Terms required", "Clauses obligatoires"),
      no: tr("No duty here", "Aucune obligation ici"),
      note: tr(
        "The June text allowed disclosure terms. The accepted change requires a decision in every case and terms if disclosure is appropriate. This does not guarantee a notice to you.",
        "Le texte de juin permettait des clauses de divulgation. Le changement impose une décision dans chaque cas et des clauses si la divulgation est appropriée. Cela ne garantit pas que vous recevrez un avis.",
      ),
      cite: "4(c) · cl. 41 · § 7(1.1)–(1.3)",
    },
    {
      label: tr("Annual reporting", "Rapport annuel"),
      title: tr(
        "Would Parliament get yearly subscriber order counts?",
        "Le Parlement recevrait-il un bilan annuel des ordonnances ?",
      ),
      facts: tr(
        "Consider the first 90 days of a calendar year. Were both Criminal Code provisions (§§ 487.0142 and 487.11) in force before that year?",
        "Durant les 90 premiers jours de l’année, les deux dispositions du Code criminel (art. 487.0142 et 487.11) étaient-elles en vigueur avant le début de l’année ?",
      ),
      options: [
        tr("Not yet", "Pas encore"),
        tr("Both in force", "Les deux en vigueur"),
      ],
      yes: tr("Report required", "Rapport exigé"),
      no: tr("No duty here", "Aucune obligation ici"),
      note: tr(
        "The Senate proposed a yearly report on applications, orders and outcomes. The House declined it. Other reporting and the parliamentary review in clause 48 are separate.",
        "Le Sénat proposait un rapport annuel sur les demandes, les ordonnances et leurs résultats. La Chambre l’a refusé. Les autres rapports et l’examen parlementaire prévu à l’article 48 sont distincts.",
      ),
      cite: "3 · cl. 38.1",
    },
    {
      label: tr("Proportionality", "Proportionnalité"),
      title: tr(
        "Would one weak condition stop an order?",
        "Une seule condition peut-elle bloquer un arrêté ?",
      ),
      facts: tr(
        "The Minister has considered the listed factors and finds the order as a whole necessary and proportionate. Does every obligation also meet that test on its own?",
        "Après examen des facteurs prévus, le ministre juge l’arrêté dans son ensemble nécessaire et proportionné. Chaque obligation satisfait-elle aussi à ce critère séparément ?",
      ),
      options: [
        tr("One falls short", "Une obligation échoue"),
        tr("Each passes", "Toutes satisfont au critère"),
      ],
      yes: tr("Blocked by this test", "Bloqué par ce critère"),
      no: tr("No block here", "Aucun blocage ici"),
      note: tr(
        "June listed factors to consider. The Senate wanted each obligation justified separately. The House required the Minister to justify the order as a whole. Passing this single test cannot establish the order’s validity.",
        "En juin, le texte énumérait des facteurs à considérer. Le Sénat voulait que chaque obligation soit justifiée séparément. La Chambre a exigé que le ministre justifie l’arrêté dans son ensemble. Ce seul critère ne suffit pas à établir la validité de l’arrêté.",
      ),
      cite: "4(d)(i)–(v) · cl. 41 · § 7(3)",
    },
  ];
  const item = cases[selected];
  const stages = [
    tr("Commons", "Communes"),
    tr("Senate proposal", "Proposition du Sénat"),
    tr("Agreed text", "Texte convenu"),
  ];
  const dates =
    lang === "fr"
      ? ["18 juin", "3 déc.", "14 déc."]
      : ["Jun 18", "Dec 3", "Dec 14"];
  return (
    <div id="compare" className={s.comparison}>
      <div className={s.tabs}>
        {cases.map((c, i) => (
          <button
            key={i}
            aria-pressed={selected === i}
            onClick={() => {
              choose(i);
              set(i === 0 || i === 4 ? 0 : 1);
            }}
          >
            {c.label}
          </button>
        ))}
      </div>
      <div className={s.question}>
        <h2>{item.title}</h2>
        <p>{item.facts}</p>
        <div className={s.options}>
          {item.options.map((option, i) => (
            <button key={i} aria-pressed={i === input} onClick={() => set(i)}>
              {option}
            </button>
          ))}
        </div>
      </div>
      <div aria-live="polite" aria-atomic="true">
        <div className={s.stages}>
          {changes[selected][input].map((value, i) => (
            <div key={i}>
              <small>
                {dates[i]} · {stages[i]}
              </small>
              <strong>{value ? item.yes : item.no}</strong>
            </div>
          ))}
        </div>
        <p>{item.note}</p>
      </div>
      <div className={s.note}>
        {tr("Amendment", "Amendement")} {item.cite}
      </div>
      <Share
        id={`v1-${names[selected]}-${input}`}
        target="compare"
        sources={[bill, amendments, senate, record]}
        text={[
          item.title,
          item.facts,
          item.options[input],
          ...changes[selected][input].map(
            (v, i) => stages[i] + " · " + (v ? item.yes : item.no),
          ),
          item.note,
          item.cite,
        ].join("\n")}
      />
      <details>
        <summary>
          {tr(
            "Check the sources and model",
            "Vérifier les sources et le modèle",
          )}
        </summary>
        <p>
          {tr(
            "Each column tests the same facts against one narrow requirement. Semantica’s LawLib.Deontic.KD checks whether every allowed outcome in our model includes the action. A missing duty here says nothing about other legal powers or obligations. All 30 model inputs passed validation.",
            "Chaque colonne applique une exigence aux mêmes faits. LawLib.Deontic.KD de Semantica vérifie si toutes les issues admises par le modèle incluent l’action. L’absence d’obligation ici ne tranche aucun autre pouvoir ou devoir. Les 30 entrées du modèle ont été validées.",
          )}
        </p>
        <p>
          {[bill, amendments, senate].map((url, i) => (
            <a key={url} href={url}>
              {stages[i]} ↗{" "}
            </a>
          ))}
        </p>
        <a href="/bills/45-1/Amendments.lean" download>
          {tr("Download the model", "Télécharger le modèle")} ↓
        </a>
      </details>
    </div>
  );
}
