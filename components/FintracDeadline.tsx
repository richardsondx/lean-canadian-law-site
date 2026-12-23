"use client";

import { useState, type FormEvent } from "react";
import { useLanguage } from "./LanguageProvider";

export default function FintracDeadline() {
  const { lang } = useLanguage();
  const fr = lang === "fr";
  const [days, setDays] = useState("30");
  const [status, setStatus] = useState<"idle" | "checking" | "within" | "outside" | "error">("idle");

  async function verify(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("checking");
    try {
      const response = await fetch("https://lean-law-semantica.vercel.app/api/compare", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify("fintrac:" + Number(days)),
        signal: AbortSignal.timeout(8000),
      });
      if (!response.ok) throw new Error("Verification unavailable");
      const [verdict, , worlds] = await response.json();
      if (worlds !== 1 || !["VERIFIED", "REFUTED"].includes(verdict)) {
        throw new Error("Unexpected verification result");
      }
      setStatus(verdict === "VERIFIED" ? "within" : "outside");
    } catch {
      setStatus("error");
    }
  }

  return (
    <form className="panel" onSubmit={verify}>
      <h3>{fr ? "Tester le délai de 30 jours" : "Test the 30-day reporting window"} · § 156(4)</h3>
      <p>{fr
        ? "Cette comparaison porte uniquement sur le délai ordinaire suivant la fin de l’évaluation."
        : "This comparison checks the ordinary reporting window after the review is completed."}</p>
      <label>
        {fr ? "Jours écoulés" : "Days elapsed"}{" "}
        <input type="number" min={0} max={365} step={1} required value={days}
          disabled={status === "checking"}
          onChange={event => { setDays(event.target.value); setStatus("idle"); }} />
      </label>{" "}
      <button type="submit" disabled={status === "checking"}>
        {fr ? "Vérifier avec Semantica" : "Verify with Semantica"}
      </button>
      <output aria-live="polite" style={{ display: "block" }}>
        {status === "checking" && (fr ? "Vérification en cours…" : "Checking…")}
        {status === "within" && (fr ? "Vérifié · dans le délai" : "Verified · within the window")}
        {status === "outside" && (fr ? "Vérifié · hors délai" : "Verified · outside the window")}
        {status === "error" && (fr ? "Vérification indisponible" : "Verification unavailable")}
      </output>
    </form>
  );
}
