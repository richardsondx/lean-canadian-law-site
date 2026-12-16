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
          "Choose a bill, copy the prompt and paste it into ChatGPT or Claude. Your agent will build a guide where you can change one fact and see how the answer changes.",
          "Choisissez un projet de loi, copiez la consigne et collez-la dans ChatGPT ou Claude. Votre agent créera un guide pour voir comment un seul fait peut changer la réponse.",
        )}
      </p>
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
            maxLength={400}
            value={question}
            onChange={(e) => ask(e.target.value)}
            placeholder={t(
              "How would this affect my small business?",
              "Quels effets sur ma petite entreprise ?",
            )}
          />
        </label>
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
          <strong>
            {t(
              "Coverage varies by provision.",
              "La couverture varie selon la disposition.",
            )}
          </strong>{" "}
          {t(
            "Your agent uses official sources. Lean Canadian Law models only some rules. The guide should say what Semantica checked, if anything, and what remains uncertain.",
            "Votre agent consulte les sources officielles. Lean Canadian Law ne modélise que certaines règles. Le guide devrait préciser si Semantica a effectué des vérifications, lesquelles et ce qui reste incertain.",
          )}
        </p>
        <Prompt key={agent + prompt} agent={agent} prompt={prompt} />
      </section>
      <p className={s.hint}>
        {t(
          "Use fictional details. Your agent generates the guide and may make mistakes. Check the official sources. Lean Canadian Law does not review individual answers.",
          "Utilisez des faits fictifs. Votre agent crée le guide et peut se tromper. Consultez les sources officielles. Le droit canadien en Lean ne vérifie pas les réponses individuelles.",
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
