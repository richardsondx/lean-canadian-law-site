import { useText, proposal, decision, record } from "../../Tools";
import s from "../../tools.module.css";
export default function Timeline({
  bill,
  tryCase,
}: {
  bill: string;
  tryCase: (i: number) => void;
}) {
  const t = useText();
  const labels = [
    t("Kept", "Retenu"),
    t("Revised", "Modifié"),
    t("Rejected", "Rejeté"),
  ];
  const rows: [number, string, string, number?][] = [
    [
      0,
      "1–2",
      t(
        "Forms must specify the subscriber information sought.",
        "Les formulaires doivent préciser les renseignements demandés.",
      ),
      0,
    ],
    [
      0,
      "4(a)(i)",
      t(
        "Credible risk now includes unauthorized alteration as well as access. The reference to international standards was removed.",
        "Le risque crédible vise aussi la modification non autorisée. Le renvoi aux normes internationales disparaît.",
      ),
    ],
    [
      0,
      "4(b)(i)",
      t(
        "The installation reference was removed. Technical capability requirements remain.",
        "La mention de l’installation disparaît. Les exigences de capacités techniques demeurent.",
      ),
    ],
    [
      0,
      "4(b)(vii) · 4(d)(vi)",
      t(
        "Consultation is optional for regulations. For an order, the provider can require it.",
        "Consultation facultative pour un règlement. Pour un arrêté, le fournisseur peut l’exiger.",
      ),
      1,
    ],
    [
      0,
      "4(c) · 4(e)",
      t(
        "The Minister must assess disclosure. Consultation information is protected and authorization requests engage a public-interest test.",
        "Le ministre doit évaluer la divulgation. Les renseignements de consultation sont protégés et les demandes d’autorisation font intervenir l’intérêt public.",
      ),
      2,
    ],
    [
      1,
      "4(d)(i)–(v)",
      t(
        "The Senate wanted each obligation justified separately. The compromise tests necessity and proportionality for the whole order.",
        "Le Sénat proposait de justifier chaque obligation. Le compromis évalue la nécessité et la proportionnalité de l’arrêté entier.",
      ),
      4,
    ],
    [
      2,
      "3",
      t(
        "The proposed annual report on subscriber orders was dropped.",
        "Le rapport annuel proposé sur les ordonnances a été écarté.",
      ),
      3,
    ],
    [
      2,
      "4(a)(ii)",
      t(
        "The explicit clarification on weakening electronic protections was dropped. The systemic vulnerability safeguard remains.",
        "La précision sur l’affaiblissement des protections a été écartée. La protection contre les vulnérabilités systémiques demeure.",
      ),
    ],
    [
      2,
      "4(b)(ii)–(vi)",
      t(
        "The separate test for each obligation in a regulation was dropped.",
        "Le critère distinct pour chaque obligation d’un règlement a été écarté.",
      ),
    ],
  ];
  return (
    <section className={s.timeline} id="timeline">
      <h2>{t("Amendment timeline", "Chronologie des amendements")}</h2>
      <ol className={s.track}>
        {[
          [
            bill,
            t("18 Jun · Commons", "18 juin · Communes"),
            t("The House passes its version.", "La Chambre adopte sa version."),
          ],
          [
            proposal,
            t("3 Dec · Senate", "3 déc. · Sénat"),
            t(
              "The Senate sends amendments to the House.",
              "Le Sénat transmet ses amendements à la Chambre.",
            ),
          ],
          [
            decision,
            t("9 Dec · Commons", "9 déc. · Communes"),
            t(
              "The House accepts some changes and rewrites the test for orders. Its message appears in the Senate record.",
              "La Chambre accepte certains changements et reformule le critère des arrêtés. Son message figure au compte rendu du Sénat.",
            ),
          ],
          [
            record,
            t("14 Dec · Senate", "14 déc. · Sénat"),
            t(
              "The Senate accepts the compromise and does not insist on the other changes.",
              "Le Sénat accepte le compromis et n’insiste pas sur les autres changements.",
            ),
          ],
        ].map(([url, title, note]) => (
          <li key={title}>
            <a href={url}>{title} ↗</a>
            {note}
          </li>
        ))}
      </ol>
      <h3>{t("Decisions by topic", "Décisions par sujet")}</h3>
      {rows.map(([k, id, desc, i]) => (
        <div className={s.row} key={id}>
          <span data-kind={k}>{labels[k]}</span>
          <div>
            <small>{id}</small>
            <br />
            {desc}{" "}
            {i !== undefined && (
              <button onClick={() => tryCase(i)}>
                {t("Try example", "Essayer")} ↑
              </button>
            )}
          </div>
        </div>
      ))}
    </section>
  );
}
