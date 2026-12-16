"use client";

import { useState } from "react";
import { useLanguage } from "@/components/LanguageProvider";
import { useText, issue } from "./Tools";
import { identify } from "./bill";
import { agents, guidePrompt, type Agent } from "./prompt";
import results from "./45-1/c-22/results.json";
import s from "./tools.module.css";

function Prompt({ agent, prompt }: { agent: Agent; prompt: string }) {
  const t = useText();
  const [state, setState] = useState<"ready" | "copied" | "manual">("ready");
  async function copy() {
    try {
      await navigator.clipboard.writeText(prompt);
      setState("copied");
    } catch {
      setState("manual");
    }
  }
  return (
    <>
      <div className={s.actions}>
        <button className={s.copy} disabled={!prompt} onClick={copy}>
          {state === "copied"
            ? t("Copied ✓", "Copié ✓")
            : t("Copy prompt", "Copier la consigne")}
        </button>
        <a href={agents[agent]} target="_blank" rel="noreferrer">
          {t("Open ", "Ouvrir ")}
          {agent} ↗
        </a>
      </div>
      <div role="status">
        {state === "copied" && (
          <p className={s.next}>
            {t(
              `Paste the prompt into a new ${agent} chat with web access and send it.`,
              `Collez la consigne dans une nouvelle conversation ${agent} avec accès au Web et envoyez-la.`,
            )}
          </p>
        )}
        {state === "manual" && (
          <label>
            {t(
              "Select and copy this prompt manually.",
              "Sélectionnez et copiez cette consigne.",
            )}
            <textarea
              readOnly
              rows={5}
              onFocus={(e) => e.target.select()}
              value={prompt}
            />
          </label>
        )}
      </div>
      {prompt && state !== "manual" && (
        <details className={s.preview}>
          <summary>{t("Preview prompt", "Aperçu de la consigne")}</summary>
          <pre>{prompt}</pre>
        </details>
      )}
    </>
  );
}

function BillExample() {
  const t = useText();
  const [tab, setTab] = useState(0);
  const tabs = [t("Metadata", "Métadonnées"), t("Police demands", "Police"), t("Government access", "Accès de l’État")];
  const [kind, select] = useState(0);
  const [months, change] = useState(6);
  const fits = results[kind][months - 1];
  const kinds = [
    t("Call metadata (time and duration)", "Métadonnées d’appel (heure et durée)"),
    t("Message content", "Contenu des messages"),
    t("Browsing history", "Historique de navigation"),
    t("Social media activity", "Activité sur les réseaux sociaux"),
  ];
  return (
    // Browsers open this disclosure before hydration when linking to #retention.
    <details className={s.example} suppressHydrationWarning>
      <summary>{t("Try three examples with C-22", "Explorer trois exemples du projet C-22")}</summary>
      <div className={s.demo} id="retention">
        <small>{t("C-22 · House third reading · 45-1", "C-22 · Troisième lecture aux Communes · 45-1")}</small>
        <div className={s.scenarios} role="tablist" aria-label={t("C-22 examples", "Exemples C-22")}>
          {tabs.map((label, i) => (
            <button key={i} id={`case-${i}`} role="tab" aria-selected={tab === i}
              aria-controls={`panel-${i}`} tabIndex={tab === i ? 0 : -1}
              onClick={() => setTab(i)}
              onKeyDown={e => {
                const next = ({ ArrowRight: (i+1)%3, ArrowLeft: (i+2)%3, Home: 0, End: 2 } as Record<string, number>)[e.key];
                if (next === undefined) return;
                e.preventDefault();
                setTab(next);
                document.getElementById(`case-${next}`)?.focus();
              }}>{label}</button>
          ))}
        </div>
        <div role="tabpanel" id="panel-0" aria-labelledby="case-0" hidden={tab !== 0}>
        <h2>{t("Could your provider be required to keep your data?", "Votre fournisseur pourrait-il devoir conserver vos données ?")}</h2>
        <p>{t(
          "Imagine a regulation requiring your phone company to keep records. Change the data and the duration to test two limits in C-22.",
          "Imaginez un règlement qui oblige votre compagnie de téléphone à conserver des données. Modifiez le type de données et la durée pour tester deux limites du projet C-22."
        )}</p>
        <label>
          {t("Data to keep", "Données à conserver")}
          <select className={s.records} value={kind} onChange={e => select(Number(e.target.value))}>
            {kinds.map((label, i) => <option key={i} value={i}>{label}</option>)}
          </select>
        </label>
        <fieldset className={s.agent}>
          <legend>{t("Months to keep it", "Durée en mois")}</legend>
          <div className={s.duration}>
            {results[kind].map((_, i) => (
              <button key={i} aria-pressed={months === i + 1} onClick={() => change(i + 1)}>{i + 1}</button>
            ))}
          </div>
        </fieldset>
        <div className={s.verdict} data-fits={fits} role="status" aria-atomic="true">
          <strong>{fits ? t("Within both limits", "Les deux limites sont respectées") :
            kind && months > 6 ? t("Fails both checks", "Les deux critères échouent") :
            kind ? t("Data excluded", "Données exclues") :
            t("One month over the limit", "Un mois de trop")}</strong>
          <div className={s.check} data-pass={kind === 0}>
            <span>{kinds[kind]}</span>
            <b>{kind === 0 ? t("✓ Eligible in this example", "✓ Admissibles ici") : t("× Excluded", "× Exclues")}</b>
          </div>
          <div className={s.check} data-pass={months <= 6}>
            <span>{months} {t(months === 1 ? "month" : "months", "mois")}</span>
            <b>{months > 6 ? t("× Over 6 months", "× Plus de 6 mois") :
              months === 6 ? t("✓ At the maximum", "✓ Au maximum") :
              t("✓ Below 6 months", "✓ Moins de 6 mois")}</b>
          </div>
          {kind !== 0 ? t("A shorter period cannot make excluded data eligible.", "Une durée plus courte ne rend pas les données exclues admissibles.") :
            months > 6 ? t("Reduce the duration to six months or less.", "Réduisez la durée à six mois ou moins.") :
            t("The bill alone would not require your provider to keep these records.", "Le projet de loi à lui seul n’obligerait pas votre fournisseur à conserver ces données.")}
        </div>
        <a target="_blank" rel="noreferrer" href={t(
          "https://www.parl.ca/DocumentViewer/en/45-1/bill/C-22/third-reading#:~:text=retention%20of%20categories%20of%20metadata",
          "https://www.parl.ca/DocumentViewer/fr/45-1/projet-loi/C-22/troisieme-lecture"
        )}>{t("Read clause 41", "Lire l’article 41")} · § 5(2)(d), (4), (4.1) ↗</a>
        <details className={s.preview}>
          <summary>{t("What was checked", "Ce qui a été vérifié")}</summary>
          <p>{t(
            "We checked the six-month cap and the excluded categories. We assume the provider is covered and call times and durations reveal no excluded details. This test cannot establish whether the data is essential, the period is reasonable or a regulation applies.",
            "Nous avons vérifié le plafond de six mois et les exclusions. Nous supposons que le fournisseur est visé et que les heures et durées des appels ne révèlent rien d’exclu. Ce test ne détermine pas si les données sont essentielles, si la durée est raisonnable ou si un règlement s’applique."
          )}</p>
        </details>
        <HowItWorks topic="metadata" />
        </div>
        {[1, 2].map(i => (
          <div key={i} role="tabpanel" id={`panel-${i}`} aria-labelledby={`case-${i}`} hidden={tab !== i}>
            <AccessExample police={i === 1} />
          </div>
        ))}
      </div>
    </details>
  );
}

function AccessExample({ police }: { police: boolean }) {
  const t = useText();
  const [request, setRequest] = useState(0);
  const [second, setSecond] = useState(false);
  const choices = police ? [
    t("Confirm phone service", "Confirmer le service téléphonique"),
    t("Identify the subscriber by name", "Donner le nom de l’abonné"),
    t("Disclose the contents of a text", "Révéler le contenu d’un texto"),
  ] : [
    t("Maintain access equipment", "Entretenir le matériel d’accès"),
    t("Authorize personal data access", "Autoriser l’accès aux données"),
  ];
  const labels = police ? [t("24 hours", "24 heures"), t("23 hours", "23 heures")] :
    [t("No", "Non"), t("Yes", "Oui")];
  const fits = request === 0 && !second;
  const source = t("https://www.parl.ca/DocumentViewer/en/45-1/bill/C-22/third-reading",
    "https://www.parl.ca/DocumentViewer/fr/45-1/projet-loi/C-22/troisieme-lecture");
  return (
    <>
      <h2>{police ? t("What could police ask for without a warrant?", "Que pourrait exiger la police sans mandat ?") :
        t("Could a regulation give the government access to your data?", "Un règlement pourrait-il donner accès à vos données à l’État ?")}</h2>
      <p>{police ? t("Police ask Maya’s phone company about a number. Change what they ask for and how long the company has to reply.",
        "La police interroge la compagnie de téléphone de Maya sur un numéro. Modifiez les renseignements demandés et le délai de réponse.") :
        t("Imagine a federal regulation affecting your provider. Test the difference between preparing equipment and granting permission to see personal data.",
        "Imaginez un règlement fédéral visant votre fournisseur. Comparez la préparation du matériel et l’autorisation de consulter des données personnelles.")}</p>
      <label>
        {police ? t("Police request", "Demande de la police") : t("Purpose of the regulation", "Objet du règlement")}
        <select className={s.records} value={request} onChange={e => setRequest(Number(e.target.value))}>
          {choices.map((choice,i) => <option key={i} value={i}>{choice}</option>)}
        </select>
      </label>
      <fieldset className={s.agent}>
        <legend>{police ? t("Time to reply", "Délai de réponse") :
          t("Would compliance force a systemic security weakness?", "Le respect du règlement imposerait-il une vulnérabilité systémique ?")}</legend>
        {labels.map((label,i) => <button key={i} aria-pressed={second === Boolean(i)} onClick={() => setSecond(Boolean(i))}>{label}</button>)}
      </fieldset>
      <div className={s.verdict} data-fits={fits} role="status" aria-atomic="true">
        <strong>{police ? (request ? t("Outside this demand’s scope", "Hors du champ de cette demande") :
          second ? t("One hour short", "Il manque une heure") : t("Meets both checks", "Les deux critères sont respectés")) :
          (request ? t("No access granted", "Aucun accès accordé") : second ? t("Compliance exemption", "Dispense de conformité") :
          t("Equipment requirement possible", "Exigence technique possible"))}</strong>
        <div className={s.check} data-pass={!request}>
          <span>{choices[request]}</span>
          <b>{request ? t("× Outside this power", "× Pouvoir insuffisant") : t("✓ Within scope", "✓ Dans le champ prévu")}</b>
        </div>
        <div className={s.check} data-pass={!second}>
          <span>{police ? labels[Number(second)] : t("Systemic vulnerability", "Vulnérabilité systémique")}</span>
          <b>{police ? (second ? t("× Below 24 hours", "× Moins de 24 heures") : t("✓ At the minimum", "✓ Au minimum")) :
            (second ? t("× Required", "× Imposée") : t("✓ None assumed", "✓ Aucune supposée"))}</b>
        </div>
        {police ? t("This demand can confirm whether the company serves or served a number. It cannot compel a name or message content. The company must have at least 24 hours.",
          "La demande permet de confirmer un service actuel ou passé pour un numéro. Elle ne permet pas d’exiger un nom ni le contenu d’un message. Le délai minimal est de 24 heures.") :
          t("Access to personal information needs separate authority. A provider need not comply with a provision that forces it to introduce a systemic vulnerability or prevents a fix.",
          "L’accès aux renseignements personnels exige une autorisation distincte. Le fournisseur peut se soustraire à une disposition qui impose une vulnérabilité systémique ou empêche de la corriger.")}
      </div>
      <a target="_blank" rel="noreferrer" href={source + (police ?
        t("#:~:text=Confirmation%20of%20service%20demand", "#:~:text=vingt-quatre%20heures") :
        t("#:~:text=operational%20and%20technical%20capabilities", "#:~:text=vulnérabilité%20systémique"))}>
        {police ? t("Read clause 5 · § 487.0121(1)–(5)", "Lire l’article 5 · par. 487.0121(1) à (5)") :
          t("Read clause 41 · § 5(2)(a)–(b), (5)–(6)", "Lire l’article 41 · par. 5(2)a) et b), (5) et (6)")} ↗
      </a>
      <details className={s.preview}>
        <summary>{t("What was checked", "Ce qui a été vérifié")}</summary>
        <p>{police ? t("Only scope and time. Assume the proper form and reasonable grounds to suspect a federal offence has been or will be committed and that confirmation will help investigate it. Assume no medical or privileged disclosure and that the provider is not under investigation for that offence.",
          "Seuls l’objet et le délai sont vérifiés. On suppose le formulaire conforme et des motifs raisonnables de soupçonner qu’une infraction fédérale a été ou sera commise et que la confirmation aidera l’enquête. On exclut les renseignements médicaux ou protégés et tout fournisseur visé par cette enquête.") :
          t("We assume a core provider and take your security assessment as given. We check only the proposed regulation power and the systemic vulnerability exception. We do not assess an actual system, order or warrant.",
          "On suppose un fournisseur principal et on accepte votre évaluation de sécurité. Seuls le pouvoir réglementaire proposé et l’exception de vulnérabilité systémique sont examinés. Aucun système, ordre ou mandat réel n’est évalué.")}</p>
      </details>
      <HowItWorks topic={police ? "police" : "access"} />
    </>
  );
}

function HowItWorks({ topic }: { topic: "metadata" | "police" | "access" }) {
  const t = useText();
  const metadata = topic === "metadata";
  const police = topic === "police";
  const repo = "https://github.com/richardsondx/lean-canadian-law-site";
  const pilot = repo + "/blob/3b9e212ece3f9fc9fc7f69e93111c84ea57261b5/";
  const work = metadata ? pilot + "public/bills/45-1/C22.lean" :
    police ? repo + "/commit/3020f80" : pilot + "C22-pilot.md";
  const layers = [
    [t("Text", "Texte"), police
      ? t("Clause 5 describes a demand to confirm phone service.", "L’article 5 décrit la demande de confirmation de service.")
      : t("Clause 41 sets out proposed rules for providers.", "L’article 41 propose des règles pour les fournisseurs.")],
    [t("Rules", "Règles"), metadata
      ? t("Which data is excluded? How long could the rest be kept?", "Quelles données sont exclues ? Combien de temps peut-on conserver les autres ?")
      : police
      ? t("What can police request? How long does the provider have to reply?", "Que peut demander la police ? De quel délai dispose le fournisseur ?")
      : t("What can a regulation require? When does the security exception apply?", "Que peut imposer un règlement ? Quand l’exception de sécurité s’applique-t-elle ?")],
    [t("Logic", "Logique"), metadata
      ? t("Lean generated 28 results. Your data type selects a row and the number of months selects a column.", "Lean a produit 28 résultats. Le type de données détermine la ligne et le nombre de mois, la colonne.")
      : police
      ? t("The form checks the request and the 24-hour minimum separately. More time can’t expand the scope of a demand.", "Le formulaire vérifie séparément la demande et le minimum de 24 heures. Un délai plus long ne change pas la portée de la demande.")
      : t("The form checks the purpose and the security risk separately. Preparing equipment gives no one permission to read personal data.", "Le formulaire vérifie séparément l’objectif et le risque. Préparer du matériel ne donne pas le droit de lire des données personnelles.")],
  ];
  return (
    <details className={s.preview}>
      <summary>{t("How this example works", "Comment fonctionne cet exemple")}</summary>
      <div className={s.sourceLink}>
        <a href={work}>{metadata ? t("Bilingual rules and Lean code", "Règles bilingues et code Lean") :
          police ? t("Original 24-hour check", "Vérification initiale du délai de 24 heures") :
          t("Research on security safeguards", "Recherche sur les garanties de sécurité")} ↗</a>
      </div>
      <dl className={s.layers}>
        {layers.map(([label, description]) => (
          <div key={label}><dt>{label}</dt><dd>{description}</dd></div>
        ))}
        {metadata && <div>
          <dt>{t("Meaning", "Sens")}</dt>
          <dd>{t("Partial check. Using Semantica, we confirmed that the English and French models agree in all 28 cases. Whether they capture the bill’s meaning still needs review.",
            "Vérification partielle. Avec Semantica, nous avons confirmé que les modèles français et anglais concordent dans les 28 cas. Il reste à vérifier leur fidélité au texte du projet de loi.")}</dd>
        </div>}
      </dl>
      {!metadata && (
        <div className={s.unverified}>
          <strong>{t("Meaning not verified", "Sens non vérifié")}</strong>
          {" · "}{t("We haven’t verified that the form’s logic matches the bill’s wording.",
            "Nous n’avons pas vérifié si la logique du formulaire correspond au texte du projet de loi.")}
        </div>
      )}
      <div className={s.credit}>
        <a href="/contribute/guide/">{t("How to contribute", "Comment contribuer")} →</a>
        <div className={s.byline}>
          {t("Contributed to this", "Ont contribué à cet exemple")}
          <div className={s.avatars}>
            <a href="https://github.com/richardsondx" aria-label={t("Richardson Dackam on GitHub", "Richardson Dackam sur GitHub")}>
              <img src="https://avatars.githubusercontent.com/u/812376?v=4&s=80" width="32" height="32" alt="" loading="lazy" />
            </a>
          </div>
        </div>
      </div>
    </details>
  );
}

export default function Bills() {
  const t = useText();
  const { lang } = useLanguage();
  const [value, edit] = useState("");
  const [term, session] = useState("45-1");
  const [question, ask] = useState("");
  const [agent, choose] = useState<Agent>("ChatGPT");
  const b = identify(value, term);
  const prompt = b ? guidePrompt(b, agent, question, lang === "fr") : "";
  return (
    <article className={s.hub}>
      <small>
        {t(
          "Federal bills · Experimental",
          "Projets de loi fédéraux · Expérience",
        )}
      </small>
      <h1>
        {t(
          "What would a bill change for you?",
          "Que changerait un projet de loi pour vous ?",
        )}
      </h1>
      <p>
        {t(
          "Choose a bill. Copy the prompt into ChatGPT or Claude to try an everyday example.",
          "Choisissez un projet de loi. Collez la consigne dans ChatGPT ou Claude pour explorer un cas concret.",
        )}
      </p>
      <BillExample />
      <section
        className={s.panel}
        aria-label={t("Create a prompt", "Créer une consigne")}
      >
        <label>
          {t("Bill number or Parliament link", "Numéro ou lien du Parlement")}
          <input
            placeholder={t("e.g. C-3", "Ex. C-3")}
            autoComplete="off"
            spellCheck={false}
            value={value}
            onChange={(e) => edit(e.target.value)}
          />
        </label>
        <div className={s.flex}>
          {b ? (
            <a href={b.url} target="_blank" rel="noreferrer">
              {t("Check ", "Consulter ")}
              {b.number}
              {t(" on Parliament’s site", " sur le site du Parlement")} ↗
            </a>
          ) : value.trim() ? (
            <span role="alert">
              {t(
                "Check the bill number and session.",
                "Vérifiez le numéro et la session.",
              )}
            </span>
          ) : (
            <span>
              {t("Try ", "Essayez ")}
              {["C-3", "C-22"].map((n) => (
                <button key={n} className={s.plain} onClick={() => edit(n)}>
                  {n}
                </button>
              ))}
            </span>
          )}
          {!/^https:/i.test(value.trim()) ? (
            <details>
              <summary>Session {term}</summary>
              <label>
                {t("Parliament and session", "Législature et session")}
                <input
                  value={term}
                  placeholder="45-1"
                  onChange={(e) => session(e.target.value)}
                />
              </label>
            </details>
          ) : (
            b && <span>Session {b.session}</span>
          )}
        </div>
        <label>
          {t("Your question (optional)", "Votre question (facultatif)")}
          <input
            aria-describedby="question-privacy"
            maxLength={400}
            value={question}
            onChange={(e) => ask(e.target.value)}
            placeholder={t(
              "How would this affect my small business?",
              "Quels effets sur ma petite entreprise ?",
            )}
          />
        </label>
        <div id="question-privacy" className={s.hint}>
          {t(
            "Ask about your situation, but leave out names, addresses and other details that could identify someone.",
            "Décrivez votre situation sans donner de noms, d’adresses ni d’autres détails qui permettraient d’identifier quelqu’un.",
          )}
        </div>
        <fieldset className={s.agent}>
          <legend>{t("Your agent", "Votre agent")}</legend>
          {(Object.keys(agents) as Agent[]).map((a) => (
            <button
              key={a}
              aria-pressed={agent === a}
              onClick={() => choose(a)}
            >
              {a}
            </button>
          ))}
        </fieldset>
        <p className={s.hint}>
          {t(
            "Each example covers one rule. Open “What was checked” to see its limits.",
            "Chaque exemple porte sur une règle. Ouvrez « Ce qui a été vérifié » pour en connaître les limites.",
          )}
        </p>
        <Prompt key={agent + prompt} agent={agent} prompt={prompt} />
      </section>
      <p className={s.hint}>
        {t(
          "AI can make mistakes. Check the official sources.",
          "L’IA peut se tromper. Consultez les sources officielles.",
        )}
      </p>
      <a
        className={s.hint}
        target="_blank"
        rel="noreferrer"
        href={issue(
          b?.number || "Prompt",
          [
            agent,
            b?.url,
            t(
              "Describe the prompt or tool problem. This report is public. Leave out personal information.",
              "Décrivez le problème de consigne ou d’outil. Ce signalement est public. Omettez les renseignements personnels.",
            ),
          ]
            .filter(Boolean)
            .join("\n"),
        )}
      >
        {t(
          "Report a prompt issue on public GitHub",
          "Signaler un problème de consigne sur GitHub public",
        )}{" "}
        ↗
      </a>
    </article>
  );
}
