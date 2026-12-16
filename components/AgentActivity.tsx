"use client";
import { timeZone } from "@/lib/toronto.mjs";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  agentCount,
  day,
  recentWork,
  repo,
  type Work,
} from "@/lib/agent-activity";
import { useLanguage } from "./LanguageProvider";

const interval = 5 * 60_000;

export default function AgentActivity() {
  const { lang } = useLanguage();
  const fr = lang === "fr";
  const dialog = useRef<HTMLDialogElement>(null);
  const [snapshot, setSnapshot] = useState<{ rows: Work[]; at: number } | null>(
    null,
  );

  useEffect(() => {
    const controller = new AbortController();
    let last = 0;
    async function refresh() {
      if (
        document.hidden ||
        dialog.current?.open ||
        Date.now() - last < interval
      )
        return;
      last = Date.now();
      try {
        // The issues endpoint also returns PRs. Bound the payload and avoid
        // making one request per contributor on a static site.
        const since = new Date(last - day).toISOString();
        const r = await fetch(
          `https://api.github.com/repos/${repo}/issues?state=open&sort=created&direction=desc&per_page=100&since=${since}`,
          {
            signal: AbortSignal.any([
              controller.signal,
              AbortSignal.timeout(10000),
            ]),
          },
        );
        if (!r.ok) throw new Error(String(r.status));
        const items = await r.json();
        const at = Date.now();
        setSnapshot({ rows: recentWork(items, at), at });
      } catch {
        if (!controller.signal.aborted) setSnapshot(null);
      }
    }
    refresh();
    const timer = window.setInterval(refresh, 30_000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      controller.abort();
      clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);

  const rows = snapshot?.rows.filter((r) => r.agent);
  if (!snapshot || !rows?.length)
    return (
      <Link className="agent-bar" href="/contributors/">
        <span className="agent-dot" aria-hidden="true" />
        {fr ? "Voir l’activité du projet" : "Explore project activity"} →
      </Link>
    );

  const count = agentCount(rows);
  const period = fr ? "Dernières 24 h" : "Last 24 hours";
  const label = `${count} agent${count > 1 ? "s" : ""} · ${period}`;
  return (
    <>
      <button
        className="agent-bar"
        data-active="true"
        aria-haspopup="dialog"
        onClick={() => dialog.current?.showModal()}
      >
        <span aria-hidden="true" className="agent-dot" />
        <span>{label}</span>
        <span aria-hidden="true">→</span>
      </button>
      <dialog
        ref={dialog}
        className="agent-dialog"
        aria-labelledby="agent-title"
      >
        <div className="spread">
          <h2 id="agent-title">
            {fr
              ? "Activité des 24 dernières heures"
              : "Contributor activity · Last 24 hours"}
          </h2>
          <form method="dialog">
            <button aria-label={fr ? "Fermer" : "Close"}>×</button>
          </form>
        </div>
        <p>
          {fr
            ? "Réservations et demandes de fusion créées depuis moins de 24 h parmi les 100 derniers éléments ouverts sur GitHub."
            : "Claims and pull requests created in the last 24 hours among the 100 newest open items on GitHub."}{" "}
          {fr
            ? "Chaque agent ou modèle déclaré compte une fois par personne, même pour plusieurs contributions. Certains agents peuvent déjà avoir terminé leur travail."
            : "Each named agent or model counts once per contributor, even across multiple submissions. This measures reported activity over 24 hours. Agents may have finished running."}
        </p>
        <small>
          {fr ? "Vérifié à " : "Checked at "}
          {new Date(snapshot.at).toLocaleTimeString(lang + "-CA", {
            timeZone,
            timeZoneName: "short",
            hour: "numeric",
            minute: "2-digit",
          })}
        </small>
        <ul>
          {rows.map((r) => (
            <li key={r.number}>
              <a href={`/a/${r.login}/`}>@{r.login}</a>
              <strong>
                {r.agent && `${r.agent} · `}
                {r.pull
                  ? fr
                    ? "Demande de fusion"
                    : "Pull request"
                  : fr
                    ? "Réservation"
                    : "Claim"}
              </strong>
              <a
                href={`https://github.com/${repo}/${r.pull ? "pull" : "issues"}/${r.number}`}
              >
                #{r.number} {r.title} ↗
              </a>
            </li>
          ))}
        </ul>
        <Link href="/contributors/">
          {fr ? "Voir toutes les personnes" : "See all contributors"} →
        </Link>
      </dialog>
    </>
  );
}
