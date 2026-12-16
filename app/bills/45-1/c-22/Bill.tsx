"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { useCivic } from "@/components/Civic";
import Comparison, { names } from "./Comparison";
import { Share, Status, record, decision as senate } from "../../Tools";
import Metadata, { definition } from "./Metadata";
import Timeline from "./Timeline";
import results from "./results.json";
import s from "./bill.module.css";

const code =
  "https://laws-lois.justice.gc.ca/eng/acts/c-46/section-487.012.html?wbdisable=true";

export default function Bill() {
  const { tr } = useCivic();
  const [kind, select] = useState(0);
  const [months, change] = useState(6);
  const [selected, choose] = useState(0);
  const [input, set] = useState(0);
  const [invalid, warn] = useState(false);
  const tryCase = (i: number) => {
    choose(i);
    set(i === 0 || i === 4 ? 0 : 1);
    warn(false);
    history.replaceState(null, "", location.pathname + "#compare");
    document.getElementById("compare")?.scrollIntoView();
  };
  useEffect(() => {
    const id = new URLSearchParams(location.search).get("case");
    if (id === null) return;
    if (id === "v1-call") {
      requestAnimationFrame(() =>
        document.getElementById("metadata")?.scrollIntoView(),
      );
      return;
    }
    const match = /^v1-([a-z]+)-([01])$/.exec(id);
    const retention = /^v1-retention-([0-3])-([1-7])$/.exec(id);
    if (retention) {
      select(+retention[1]);
      change(+retention[2]);
    } else if (match && names.includes(match[1])) {
      choose(names.indexOf(match[1]));
      set(+match[2]);
    } else {
      warn(true);
      window.scrollTo(0, 0);
      return;
    }
    requestAnimationFrame(() =>
      document
        .getElementById(retention ? "retention" : "compare")
        ?.scrollIntoView(),
    );
  }, []);
  const inside = results[kind][months - 1];
  const bill =
    "https://www.parl.ca/DocumentViewer/" +
    tr(
      "en/45-1/bill/C-22/third-reading",
      "fr/45-1/projet-loi/C-22/troisieme-lecture",
    );
  const kinds = [
    tr("Call time and duration only", "Heure et durée de l’appel seulement"),
    tr("Message content", "Contenu d’un message"),
    tr("Web browsing history", "Historique de navigation Web"),
    tr("Social media activity", "Activités sur les médias sociaux"),
  ];
  const sections = ["", "a", "b", "c"];
  return (
    <article className={s.page}>
      <nav>
        <Link href="/bills/">← {tr("Bills", "Projets de loi")}</Link> /{" "}
        {tr("Bill", "Projet de loi")} C-22 · 45-1
      </nav>
      <Status />
      {invalid && (
        <p role="alert">
          {tr(
            "Unknown example. Showing the default settings.",
            "Exemple inconnu. Paramètres par défaut affichés.",
          )}
        </p>
      )}
      <h1>
        {tr(
          "C-22 and your digital privacy",
          "C-22 et votre vie privée en ligne",
        )}
      </h1>
      <p className={s.lead}>
        {tr(
          "What could a provider keep about your calls? Start with a sample record, then test how the Senate amendments would affect you.",
          "Que pourrait conserver un fournisseur sur vos appels ? Examinez un relevé fictif et testez les effets des amendements du Sénat.",
        )}
      </p>
      <nav className={s.jumps}>
        <a href="#metadata">{tr("What is metadata?", "Les métadonnées")}</a>
        <a href="#compare">{tr("Amendments", "Amendements")}</a>
        <a href="#timeline">{tr("Timeline", "Chronologie")}</a>
        <a href="#retention">{tr("Six-month limit", "Limite de six mois")}</a>
        <a href="#audit">{tr("Bill audit", "Audit du projet")}</a>
      </nav>
      <Metadata bill={bill} />
      <h2>
        {tr(
          "Try the same facts across three versions",
          "Comparer les mêmes faits dans trois versions",
        )}
      </h2>
      <Comparison
        bill={bill}
        senate={senate}
        selected={selected}
        input={input}
        choose={choose}
        set={set}
      />
      <Timeline bill={bill} tryCase={tryCase} />
      <h2 id="retention">
        {tr(
          "Would my provider have to keep six months of data?",
          "Mon fournisseur devrait-il conserver six mois de données ?",
        )}
      </h2>
      <p className={s.lead}>
        {tr(
          "No automatic duty. Six months is the longest period a regulation could require under this proposal. Which records would be kept, by whom and for how long would depend on further decisions.",
          "Aucune obligation automatique. Six mois serait la durée maximale qu’un règlement pourrait imposer. D’autres décisions détermineraient les données visées, les fournisseurs concernés et la durée de conservation.",
        )}
      </p>
      <div className={s.box}>
        <div>
          <small>
            {tr("Try a proposed regulation", "Simuler un règlement")} · § 5
          </small>
          <label>
            {tr(
              "What would the records reveal?",
              "Que révéleraient les données ?",
            )}
            <select
              value={kind}
              onChange={(e) => select(Number(e.target.value))}
            >
              {kinds.map((k, i) => (
                <option key={i} value={i}>
                  {k}
                </option>
              ))}
            </select>
          </label>
          <fieldset>
            <legend>
              {tr("Months of required retention", "Durée exigée en mois")}
            </legend>
            <div className={s.months}>
              {results[0].map((_, i) => (
                <button
                  key={i}
                  aria-pressed={months === i + 1}
                  onClick={() => change(i + 1)}
                >
                  {i + 1}
                </button>
              ))}
            </div>
          </fieldset>
        </div>
        <div
          className={inside ? s.open : s.closed}
          aria-live="polite"
          aria-atomic="true"
        >
          <small>
            {tr("Two limits checked", "Deux limites vérifiées")} · {months}{" "}
            {tr(months === 1 ? "month" : "months", "mois")}
          </small>
          <h2>
            {inside
              ? tr("Within these two limits", "Deux limites respectées")
              : tr("Outside this power", "Hors de ce pouvoir")}
          </h2>
          {inside && (
            <p>
              {tr(
                "This alone creates no duty to keep data. Cabinet must still be satisfied the category and every element are essential for a specified purpose. The period must also be reasonable.",
                "Cela ne crée aucune obligation de conservation. Le Cabinet doit encore juger la catégorie et chacun de ses éléments essentiels à une fin prévue. La durée doit aussi être raisonnable.",
              )}{" "}
              § 5(4.1)
            </p>
          )}
          {kind !== 0 && (
            <p>
              {kinds[kind]} —{" "}
              {tr(
                "excluded even for one month.",
                "exclusion même pour un mois.",
              )}{" "}
              § 5(4)({sections[kind]})
            </p>
          )}
          {months > 6 && (
            <p>
              {tr(
                "Seven months exceeds the six-month limit.",
                "Sept mois dépassent la limite de six mois.",
              )}{" "}
              § 5(2)(d)
            </p>
          )}
          <a href={bill}>{tr("Read clause 41", "Lire l’article 41")} ↗</a>
        </div>
      </div>
      <Share
        id={`v1-retention-${kind}-${months}`}
        target="retention"
        sources={[bill, definition, record]}
        text={[
          tr(
            "Proposed regulation for a core provider",
            "Projet de règlement visant un fournisseur principal",
          ),
          kinds[kind] +
            " · " +
            months +
            " " +
            tr(months === 1 ? "month" : "months", "mois"),
          inside
            ? tr(
                "Within these two limits only. No automatic duty. § 5(2)(d), (4), (4.1)",
                "Deux limites respectées seulement. Aucune obligation automatique. § 5(2)d), (4), (4.1)",
              )
            : "",
          kind
            ? tr("Excluded", "Exclusion") + " § 5(4)(" + sections[kind] + ")"
            : "",
          months > 6
            ? tr("Exceeds six months", "Dépasse six mois") + " § 5(2)(d)"
            : "",
          tr("Clause 41", "Article 41"),
        ]
          .filter(Boolean)
          .join("\n")}
      />
      <p className={s.note}>
        {tr(
          "Assume a covered provider. The call example assumes neither field reveals excluded details. Try one month of browsing history to see why the type of data matters.",
          "On suppose un fournisseur principal et un appel dont les deux champs ne révèlent rien d’exclu. Essayez un mois d’historique Web pour voir l’effet du type de données.",
        )}
      </p>
      <details>
        <summary>
          {tr(
            "How Lean and Semantica checked 28 examples",
            "Comment Lean et Semantica ont vérifié 28 exemples",
          )}
        </summary>
        <p>
          {tr(
            "We translated the English and French limits into two rules. Semantica’s LawLib.Bilingual found no disagreement across four data cases and seven durations. Lean generated the table used here. If we change “at most six” to “under six”, month six exposes the error.",
            "Nous avons traduit les limites anglaises et françaises en deux règles. LawLib.Bilingual de Semantica ne relève aucun écart pour quatre cas et sept durées. Lean a produit le tableau utilisé ici. Remplacer « au plus six » par « moins de six » fait apparaître un écart au sixième mois.",
          )}
        </p>
        <p>
          {tr(
            "The model assumes a core provider and takes what the records reveal as given. It cannot classify real logs, determine reasonableness, verify the translations or decide whether a provider must comply.",
            "Le modèle suppose un fournisseur principal et tient pour acquis ce que révèlent les données. Il ne classe pas les journaux réels et ne tranche ni le caractère raisonnable, ni la fidélité des traductions, ni l’obligation de se conformer.",
          )}
        </p>
        <a href="/bills/45-1/C22.lean" download>
          {tr("Download the Lean source", "Télécharger le code Lean")} ↓
        </a>
      </details>
      <section>
        <small>
          {tr("Lawful Access Act, 2026", "Loi de 2026 sur l’accès légal")}
        </small>
        <h2>
          {tr(
            "Keeping records and getting access",
            "Conserver les données et y accéder",
          )}
        </h2>
        <p>
          <a href={code}>
            {tr(
              "Existing Criminal Code § 487.012",
              "Code criminel actuel, art. 487.012",
            )}
          </a>{" "}
          —{" "}
          {tr(
            "An officer can already demand preservation of computer data held when the demand arrives, subject to investigative conditions. C-22 would allow rules for whole categories of records without an individual demand for each user.",
            "Un agent peut déjà exiger, sous certaines conditions liées à une enquête, la préservation de données informatiques détenues à la réception de la demande. C-22 permettrait de viser des catégories entières sans demande individuelle pour chaque utilisateur.",
          )}
        </p>
        <p>
          <a href={bill}>{tr("Part 1", "Partie 1")}</a> —{" "}
          {tr(
            "An officer with the required grounds could require a telecom provider to confirm a service relationship (§ 487.0121). Obtaining specified subscriber details under § 487.0142 would require a judicial order. Keeping a record alone would give police no right to read it.",
            "Un agent ayant les motifs requis pourrait exiger la confirmation d’un lien de service de télécommunication (art. 487.0121). Obtenir les renseignements précisés sur l’abonné en vertu de l’art. 487.0142 exigerait une ordonnance judiciaire. La conservation seule ne donnerait aucun droit de lecture à la police.",
          )}
        </p>
        <p>
          <a href={bill}>{tr("Part 2", "Partie 2")}</a> —{" "}
          {tr(
            "The schedule of core providers is empty in the Commons text. Cabinet could add classes. A separate ministerial order could reach even a provider outside those classes, subject to safeguards including written approval by the Intelligence Commissioner (§§ 5–8). That route is outside this example.",
            "L’annexe des fournisseurs principaux est vide dans le texte des Communes. Le Cabinet pourrait ajouter des catégories. Un arrêté ministériel distinct pourrait même viser un fournisseur hors de ces catégories, sous réserve notamment de l’approbation écrite du commissaire au renseignement (art. 5 à 8). Ce cas dépasse la simulation.",
          )}
        </p>
      </section>
      <details>
        <summary>
          {tr(
            "Could a provider tell me about an order?",
            "Mon fournisseur pourrait-il me parler d’un arrêté ?",
          )}
        </summary>
        <p>
          {tr(
            "Section 14 would generally protect even the fact of an order. Exceptions include disclosures permitted by the Act or the Canada Evidence Act. Under § 15, on request the Minister must authorize disclosure to a regulator where the information is relevant to its functions. That does not guarantee notice to users.",
            "L’article 14 protégerait généralement même l’existence de l’arrêté. Des exceptions sont prévues par la loi proposée ou la Loi sur la preuve au Canada. Sur demande, le ministre devrait autoriser la communication à un organisme de réglementation si les renseignements sont pertinents à ses fonctions (art. 15). Rien ne garantit un avis aux utilisateurs.",
          )}
        </p>
      </details>
      <section id="audit" className={s.audit}>
        <small>F5 · {tr("Structural audit", "Audit structurel")}</small>
        <h2>
          {tr("One change was already law", "Un changement déjà en vigueur")}
        </h2>
        <p>
          {tr(
            "Clause 17 repeats an exception to Criminal Code § 489.1 for computer data other than virtual currency or other digital assets. C-16 already made that change on July 18. Clause 39(2) would repeal clause 17, leaving the existing exception in place.",
            "L’article 17 reprend une exception à l’article 489.1 du Code criminel pour les données informatiques autres que la monnaie virtuelle ou les autres actifs numériques. C-16 l’a déjà introduite le 18 juillet. Le paragraphe 39(2) abrogerait l’article 17 et laisserait l’exception en place.",
          )}{" "}
          <a href="https://www.parl.ca/DocumentViewer/en/45-1/bill/C-16/royal-assent">
            C-16 §§ 43, 205 ↗
          </a>
        </p>
        <details>
          <summary>
            {tr(
              "See all five checks across 48 Commons clauses",
              "Voir les cinq vérifications des 48 articles des Communes",
            )}
          </summary>
          <ol>
            <li>
              {tr(
                "54 targets found. None of the 67 additions collided with an existing label.",
                "54 cibles trouvées. Aucun des 67 ajouts ne reprend un identifiant existant.",
              )}
            </li>
            <li>
              {tr(
                "123 extracted references resolved at section level.",
                "123 renvois extraits mènent à un article.",
              )}
            </li>
            <li>
              {tr(
                "No whole section of an existing consolidated Act repealed. Five references to clause 17 occur in the coordination clause.",
                "Aucun article entier d’une loi codifiée abrogé. Cinq renvois à l’article 17 figurent dans la disposition de coordination.",
              )}
            </li>
            <li>
              {tr(
                "Of 13 definition references, nine matched locally. The other four point to Criminal Code terms in §§ 2 and 487.011.",
                "Sur 13 renvois à des définitions, neuf concordent localement. Les quatre autres visent les articles 2 et 487.011 du Code criminel.",
              )}
            </li>
            <li>
              {tr(
                "77 tagged internal references found their targets.",
                "Les 77 renvois internes balisés ont une cible.",
              )}
            </li>
          </ol>
          <p>
            {tr(
              "We used the June English XML and a November 16 repository snapshot. Five additional section references from the agreed amendments were checked separately. Extraction can miss references. This is neither a full consolidation nor a ruling on legality.",
              "Nous avons utilisé le XML anglais de juin et le dépôt du 16 novembre. Cinq renvois supplémentaires issus des amendements convenus ont été vérifiés séparément. L’extraction peut omettre des renvois. Il ne s’agit ni d’une codification complète ni d’un avis sur la légalité.",
            )}
          </p>
          <a download href="/bills/45-1/c22-operations.csv">
            {tr("Clause list", "Articles")} ↓
          </a>{" "}
          ·{" "}
          <a download href="/bills/45-1/c22-f5.json">
            {tr("Findings", "Résultats")} ↓
          </a>{" "}
          ·{" "}
          <a download href="/bills/45-1/F5.lean">
            Lean ↓
          </a>
        </details>
      </section>
      <section>
        <h2>{tr("What to watch next", "À surveiller")}</h2>
        <p>
          {tr(
            "If enacted, most of Part 1 would start on day 180 after assent. Part 2 needs a separate Cabinet order (§§ 40, 47). Look for the provider classes and specific fields in any proposed regulations. Could combining those fields reveal browsing history?",
            "Après sanction, la majeure partie de la partie 1 entrerait en vigueur le 180ᵉ jour suivant la sanction. La partie 2 nécessiterait un décret distinct (art. 40 et 47). Surveillez les catégories de fournisseurs et les champs visés par tout projet de règlement. Leur combinaison pourrait-elle révéler l’historique Web ?",
          )}
        </p>
        <p className={s.note}>
          {tr(
            "Draft for review · Commons third reading, June 18, read with December messages. No final consolidation or legal advice.",
            "Ébauche à réviser · Troisième lecture aux Communes le 18 juin et messages de décembre. Ni texte définitif consolidé ni avis juridique.",
          )}{" "}
          <a href={senate}>
            {tr("Senate record", "Débat du Sénat (anglais)")} ↗
          </a>
        </p>
      </section>
    </article>
  );
}
