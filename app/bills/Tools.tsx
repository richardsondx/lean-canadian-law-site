"use client";
import { useEffect, useState } from "react";
import { useLanguage } from "@/components/LanguageProvider";
import s from "./tools.module.css";

export function useText() {
  const { lang } = useLanguage();
  return (en: string, fr: string) => (lang === "fr" ? fr : en);
}
export function Copy({ label, value }: { label: string; value: () => string }) {
  const tr = useText();
  const [feedback, set] = useState("");
  return (
    <>
      <button
        className={s.copy}
        onClick={async () => {
          const text = value();
          try {
            await navigator.clipboard.writeText(text);
            set("ok");
            setTimeout(() => set(""), 2200);
          } catch {
            set(text);
          }
        }}
      >
        {label}
      </button>
      <span role="status">
        {feedback === "ok" ? (
          tr(" Copied", " Copié")
        ) : feedback ? (
          <textarea
            aria-label={label}
            readOnly
            onFocus={(e) => e.target.select()}
            value={feedback}
          />
        ) : null}
      </span>
    </>
  );
}
export function issue(title: string, body: string) {
  const url = new URL(
    "https://github.com/richardsondx/lean-canadian-law/issues/new",
  );
  url.searchParams.set("title", "[Bills pilot] " + title);
  url.searchParams.set("body", body);
  return url.href;
}
export const record = "https://www.parl.ca/legisinfo/en/bill/45-1/c-22";
export const proposal =
  "https://www.ourcommons.ca/DocumentViewer/en/45-1/house/sitting-178/journals";
export const decision =
  "https://sencanada.ca/en/content/sen/chamber/451/debates/114db_2026-12-14-e?language=e";
export function Status() {
  const tr = useText();
  const [flag, set] = useState("");
  useEffect(() => {
    fetch("/bills/status.json", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => set(d.state))
      .catch(() => set("unknown"));
  }, []);
  return (
    <aside className={s.status}>
      {tr(
        "Experiment · 15 Dec 2026 snapshot · Awaiting assent on that date.",
        "Expérience · État au 15 déc. 2026 · En attente de la sanction à cette date.",
      )}{" "}
      <a href={record}>
        {tr("Check Parliament for updates", "Vérifier auprès du Parlement")} ↗
      </a>
      {flag && flag !== "snapshot" && (
        <strong>
          {flag === "assented"
            ? tr(
                "Royal assent recorded. Historical examples only. Check commencement separately.",
                "Sanction royale enregistrée. Exemples historiques. Vérifiez l’entrée en vigueur séparément.",
              )
            : flag === "changed"
              ? tr(
                  "Parliament’s record changed. Examples await review.",
                  "Le dossier a changé. Exemples à réviser.",
                )
              : tr(
                  "Update check unavailable.",
                  "Vérification des mises à jour indisponible.",
                )}
        </strong>
      )}
    </aside>
  );
}
export function Share({
  id,
  target,
  text,
  sources,
}: {
  id: string;
  target: string;
  text: string;
  sources: string[];
}) {
  const { lang } = useLanguage();
  const tr = useText();
  const path = "/bills/45-1/c-22/?case=" + id + "&lang=" + lang + "#" + target;
  const brief = [
    "C-22 · 45-1 · 2026-12-15 · " +
      tr(
        "Experimental model, not legal advice",
        "Modèle expérimental, sans valeur de conseil juridique",
      ),
    text,
    ...sources,
  ].join("\n");
  const link = () => location.origin + path;
  const [local, set] = useState(false);
  useEffect(
    () => set(["localhost", "127.0.0.1", "[::1]"].includes(location.hostname)),
    [],
  );
  return (
    <div className={s.share}>
      <Copy
        key={path}
        label={tr("Copy example + sources", "Copier le cas et les sources")}
        value={() => brief + (local ? "" : "\n" + link())}
      />
      <Copy
        key={"link" + path}
        label={tr("Copy link", "Copier le lien")}
        value={link}
      />
      <a
        target="_blank"
        rel="noreferrer"
        href={issue(
          "C-22 · " + id,
          brief +
            "\n" +
            path +
            "\n\n" +
            tr(
              "What looks wrong?\nExpected result and source:",
              "Quelle est l’erreur ?\nRésultat attendu et source :",
            ),
        )}
      >
        {tr("Report a problem", "Signaler un problème")} ↗
      </a>
      <div>
        {local &&
          tr(
            "Preview links work on this device only. Share the copied text elsewhere. ",
            "Liens locaux sur cet appareil seulement. Partagez plutôt le texte ailleurs. ",
          )}
        {tr(
          "GitHub reports are public. Omit personal details.",
          "Signalements publics sur GitHub. Omettez les renseignements personnels.",
        )}
      </div>
    </div>
  );
}
