"use client";

import { useState } from "react";
import { useLanguage } from "@/components/LanguageProvider";
import { useText, issue } from "./Tools";
import { identify } from "./bill";
import { agents, guidePrompt, type Agent } from "./prompt";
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
  const [hours, setHours] = useState(23);
  const enough = hours >= 24;
  return (
    <details className={s.example}>
      <summary>
        {t("See an example with C-22", "Voir un exemple avec C-22")}
      </summary>
      <div className={s.demo}>
        <small>
          {t(
            "C-22 · House third reading · 45-1",
            "C-22 · Troisième lecture aux Communes · 45-1",
          )}
        </small>
        <h2>
          {t(
            "Is the phone company getting enough time?",
            "La compagnie de téléphone a-t-elle assez de temps ?",
          )}
        </h2>
        <p>
          {t(
            "Police ask Maya’s phone company to confirm whether it has ever provided service for a particular number. Would this deadline meet the proposed rule?",
            "La police demande à la compagnie de téléphone de Maya si elle a déjà fourni un service pour un numéro précis. Ce délai respecterait-il la règle proposée ?",
          )}
        </p>
        <fieldset className={s.agent}>
          <legend>{t("Time to reply", "Délai de réponse")}</legend>
          {[23, 24].map((h) => (
            <button
              key={h}
              type="button"
              aria-pressed={hours === h}
              onClick={() => setHours(h)}
            >
              {h} {t("hours", "heures")}
            </button>
          ))}
        </fieldset>
        <div className={s.verdict} aria-live="polite" aria-atomic="true">
          <strong>{enough ? t("Yes", "Oui") : t("No", "Non")}</strong>
          {enough
            ? t(
                "Exactly 24 hours meets the proposed minimum.",
                "Un délai de 24 heures correspond au minimum proposé.",
              )
            : t(
                "That’s one hour short. The proposal would give the company at least 24 hours.",
                "Il manque une heure. Le texte proposé accorderait au moins 24 heures à la compagnie.",
              )}
        </div>
        <a
          target="_blank"
          rel="noreferrer"
          href={t(
            "https://www.parl.ca/DocumentViewer/en/45-1/bill/C-22/third-reading#:~:text=not%20less%20than%2024%20hours",
            "https://www.parl.ca/DocumentViewer/fr/45-1/projet-loi/C-22/troisieme-lecture#:~:text=au%20moins%20vingt-quatre%20heures",
          )}
        >
          {t("Read clause 5", "Lire l’article 5")} · 487.0121(5) ↗
        </a>
        <details className={s.preview}>
          <summary>{t("What was checked", "Ce qui a été vérifié")}</summary>
          <p>
            {t(
              "We compared the deadline with the minimum in this version of the bill. We didn’t assess whether police could make the request.",
              "Nous avons comparé le délai au minimum prévu dans cette version du projet de loi. Nous n’avons pas vérifié si la police pouvait faire cette demande.",
            )}
          </p>
        </details>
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
