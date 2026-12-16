import { useText, Share, record } from "../../Tools";
import s from "./bill.module.css";
export const definition =
  "https://laws-lois.justice.gc.ca/eng/acts/C-46/section-487.011.html?wbdisable=true";
export default function Metadata({ bill }: { bill: string }) {
  const t = useText();
  return (
    <section id="metadata">
      <small>{t("A fictional phone call", "Un appel fictif")}</small>
      <h2>
        {t(
          "What could a call record tell someone?",
          "Que révèle le relevé d’un appel ?",
        )}
      </h2>
      <p>
        {t(
          "You call a clinic to move an appointment. The words you say are the content. Details about the call are metadata. Here’s what one record might look like.",
          "Vous appelez une clinique pour déplacer un rendez-vous. Vos paroles sont le contenu. Les détails sur l’appel sont des métadonnées. Voici un relevé possible.",
        )}
      </p>
      <dl className={s.fields}>
        {[
          [t("When", "Quand"), t("Tue, 9:12 am", "Mar., 9 h 12")],
          [t("How long", "Durée"), "4 min 18 s"],
          [t("Direction", "Sens"), t("Outgoing", "Sortant")],
          [t("Destination", "Destination"), "416-555-0142"],
        ].map(([name, value]) => (
          <div key={name}>
            <dt>{name}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <p>
        {t(
          "Someone who looks up the number might infer you contacted a clinic. The record cannot tell them what you discussed. A subscriber’s name and billing address are account details, a separate question from how the call travelled.",
          "En cherchant le numéro, on pourrait déduire que vous avez joint une clinique. Le relevé ne révèle pas votre conversation. Le nom et l’adresse de facturation relèvent du compte, une question distincte de la transmission de l’appel.",
        )}
      </p>
      <div className={s.audiences}>
        <div>
          <strong>
            {t("If you use the service", "Si vous utilisez le service")}
          </strong>
          <p>
            {t(
              "A rule could cover records about many users without each being under suspicion. Keeping a record would not by itself let police see it. A separate legal basis is needed.",
              "Une règle pourrait viser plusieurs utilisateurs sans soupçon individuel. Conserver un relevé ne donne pas à la police le droit de le consulter. Il faut un fondement juridique distinct.",
            )}
          </p>
        </div>
        <div>
          <strong>
            {t("If you run a business", "Si vous dirigez une entreprise")}
          </strong>
          <p>
            {t(
              "Using a phone does not make you a covered provider. If you provide a service, check whether a regulation covers your class or an order applies to you. Look for the exact fields, dates and retention period.",
              "Utiliser un téléphone ne fait pas de vous un fournisseur visé. Si vous offrez un service, vérifiez si un règlement vise votre catégorie ou si un arrêté vous concerne. Repérez les champs, les dates et la durée exigés.",
            )}
          </p>
        </div>
      </div>
      <p>
        <strong>
          {t(
            "Which fields would be mandatory?",
            "Quels champs seraient obligatoires ?",
          )}
        </strong>{" "}
        {t(
          "The bill does not give a final list. These are examples of transmission data, one kind of metadata. The proposed retention regulation cannot require details that reveal message content, browsing history or social media activity.",
          "Le projet ne donne pas de liste définitive. Ce sont des exemples de données de transmission, un type de métadonnées. Le règlement envisagé ne peut exiger de détails révélant le contenu des messages, l’historique Web ou les activités sur les médias sociaux.",
        )}
      </p>
      <p className={s.note}>
        <a href={definition}>
          {t("Criminal Code § 487.011", "Code criminel, art. 487.011")} ↗
        </a>{" "}
        · <a href={bill}>{t("Clause 41", "Article 41")} §§ 5, 7 ↗</a> ·{" "}
        <a href="#retention">
          {t("Test the six-month limit", "Tester la limite de six mois")} ↓
        </a>
      </p>
      <Share
        id="v1-call"
        target="metadata"
        sources={[bill, definition, record]}
        text={t(
          "A fictional call to a clinic · Tuesday 9:12 am, outgoing, 4 min 18 s, 416-555-0142. The destination could reveal a clinic contact without revealing the conversation. These are illustrations, not a mandatory list. Check whether regulations or an order cover your service. Keeping a record does not itself authorize access. Clause 41 §§ 5, 7 · Criminal Code § 487.011",
          "Appel fictif à une clinique · mardi 9 h 12, sortant, 4 min 18 s, 416-555-0142. Le numéro peut indiquer un contact avec une clinique sans révéler les propos. Ces exemples ne constituent pas une liste obligatoire. Vérifiez le règlement ou l’arrêté applicable. La conservation ne donne pas en soi un droit d’accès. Article 41, art. 5 et 7 · Code criminel, art. 487.011",
        )}
      />
    </section>
  );
}
