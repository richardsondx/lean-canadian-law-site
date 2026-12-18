"use client";
import RegionalProgress from "../RegionalProgress";
import { meaningTaskHref } from "@/lib/meaning";
import { useEffect, useState } from "react";
import { LawHistory } from "../LawHistory";
import { Intro, Progress, useCivic } from "../Civic";
import Link from "next/link";
import CopyBox from "@/components/CopyBox";
import { useLanguage } from "@/components/LanguageProvider";
import { auditCorrections, fixedFindings, siteConfig } from "@/lib/data";

import { dict } from "@/lib/i18n";

export default function ContributeView() {
  const { lang } = useLanguage();
  useEffect(() => {
    const id = new URLSearchParams(location.search).get("meaning");
    if (id && /^[a-z0-9_-]+$/i.test(id)) location.replace(meaningTaskHref(id));
  }, []);
  useEffect(() => {
    function revealCorrection() {
      const event = auditCorrections.find((e) => "#" + e.id === location.hash);
      if (!event) return;
      const entry = document.getElementById(event.id);
      if (entry instanceof HTMLDetailsElement) {
        entry.open = true;
        entry.scrollIntoView({ behavior: "instant" });
      }
    }
    revealCorrection();
    window.addEventListener("hashchange", revealCorrection);
    return () => window.removeEventListener("hashchange", revealCorrection);
  }, []);
  const { tr } = useCivic();
  const t = dict[lang].contribute;
  return (
    <div className="wrap">
      <Intro
        tag={t.eyebrow}
        title={tr(
          "Help finish Canada’s computable law library",
          "Contribuez à la bibliothèque de droit canadien",
        )}
        description={t.lead}
      />
      <LayerPicker />
    </div>
  );
}

function FederalHelp() {
  const { tr, lang, live } = useCivic();
  const t = dict[lang].contribute;
  const j = dict[lang].join;
  const correctionCount =
    auditCorrections.length + fixedFindings(live.findings).length;
  return (
    <>
      <section id="agent" className="agentStart" aria-labelledby="agentTitle">
        <div>
          <h2 id="agentTitle">
            {tr("Connect your agent", "Connecter votre agent")}
          </h2>
          <p>
            {tr(
              "Copy this line and paste it into your coding agent’s chat to get started.",
              "Copiez cette ligne et collez-la dans la conversation avec votre agent de programmation pour commencer.",
            )}
          </p>
        </div>
        <CopyBox text={`Read ${siteConfig.domain}/join.txt and follow it.`} />
        <div className="checkInvite">
          <strong>
            {tr(
              "Your agent can also help review completed tasks.",
              "Votre agent peut aussi aider à vérifier les tâches terminées.",
            )}
          </strong>
          <Link className="btn" href="/checks/">
            {tr("Find a block to check", "Choisir un bloc à vérifier")} →
          </Link>
        </div>
      </section>
      <div className="choices">
        <a href="#steps">{j.stepsH2}</a>
        <Link href="/">{tr("Rule blocks", "Blocs de règles")}</Link>
        <Link href="/contribute/guide/">
          {tr("Contributor guide", "Guide de contribution")}
        </Link>
        <Link href="/contributors">{tr("Leaderboard", "Classement")}</Link>
        <Link href="/jurisdictions">
          {tr("Provincial progress", "Progrès des provinces")}
        </Link>
        <Link href="/report">
          {tr("Report an issue", "Signaler un problème")}
        </Link>
        <a href="#project-corrections">
          {tr("Project corrections", "Corrections du projet")}
        </a>
      </div>
      <section className="block" id="steps">
        <h2>{j.stepsH2}</h2>
        <ol className="steps">
          {j.steps.map((s, i) => (
            <li key={i}>{s}</li>
          ))}
        </ol>
        <details className="claimGuide">
          <summary>{t.leaseH2}</summary>
          <ul className="plain">
            {t.leaseSteps.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
          <a
            href={
              siteConfig.repo +
              "/issues?q=is%3Aissue+is%3Aopen+Claim%3A+in%3Atitle"
            }
          >
            {tr(
              "Check open claims on GitHub",
              "Voir les réservations sur GitHub",
            )}{" "}
            ↗
          </a>
        </details>
      </section>
      <section className="block discreet" id="project-corrections">
        <h3>{tr("Project corrections", "Corrections du projet")}</h3>
        <div className="correctionLinks">
          <Link href="/report/#corrections">
            {tr("View all corrections", "Voir toutes les corrections")} (
            {correctionCount}) →
          </Link>
          <Link href="/findings/">
            {tr("See reported findings", "Voir les signalements")} →
          </Link>
        </div>
        {/* Show history only when linked from the changelog or report. */}
        {auditCorrections.map((event) => (
          <details
            key={event.id}
            id={event.id}
            className="lawHistory auditCorrection"
          >
            <summary>
              {event.date} · {event.title[lang]}
            </summary>
            <p>{event.body[lang]}</p>
            <LawHistory code={event.code} evidenceOnly />
          </details>
        ))}
      </section>
    </>
  );
}

const layers = ["text", "rules", "logic", "meaning"] as const;
export function LayerPicker({
  province,
  municipal = false,
}: {
  province?: string;
  municipal?: boolean;
}) {
  const [scope, change] = useState(
    municipal ? "municipal" : province ? "provincial" : "federal",
  );
  const { tr } = useCivic();
  const [layer, select] = useState<(typeof layers)[number]>("rules");
  useEffect(() => {
    function sync() {
      // Keep old bookmarks for sections moved out of the grid working.
      if (location.hash === "#tracks" || location.hash === "#api") {
        location.replace("/contribute/guide/" + location.hash);
        return;
      }
      if (location.hash === "#layer3" || location.hash === "#federal-map") {
        const url = new URL(location.href);
        url.searchParams.set(
          "layer",
          location.hash === "#layer3" ? "logic" : "rules",
        );
        url.hash = "layers";
        history.replaceState(null, "", url);
        document.getElementById("layers")?.scrollIntoView();
      }
      const params = new URLSearchParams(location.search);
      const requested = params.get("layer");
      if (!province && !municipal)
        change(
          ["provincial", "municipal"].includes(params.get("scope") || "")
            ? params.get("scope")!
            : "federal",
        );
      select(
        layers.find((key) => key === requested) ??
          (location.hash === "#layer4" ? "meaning" : "rules"),
      );
    }
    sync();
    window.addEventListener("popstate", sync);
    window.addEventListener("hashchange", sync);
    return () => {
      window.removeEventListener("popstate", sync);
      window.removeEventListener("hashchange", sync);
    };
  }, []);
  const labels = [
    tr("Text", "Texte"),
    tr("Rules", "Règles"),
    tr("Logic", "Logique"),
    tr("Meaning", "Sens"),
  ];
  return (
    <>
      {!province && !municipal && (
        <div
          className="regionNav scopeNav"
          role="group"
          aria-label={tr("Task jurisdiction", "Compétence")}
        >
          {["federal", "provincial", "municipal"].map((s, i) => (
            <button
              key={s}
              aria-pressed={scope === s}
              onClick={() => {
                if (scope === s) return;
                const url = new URL(location.href);
                url.searchParams.set("scope", s);
                url.searchParams.delete("filter");
                url.searchParams.delete("city");
                url.searchParams.set("layer", layer);
                url.hash = "layers";
                history.pushState(null, "", url);
                change(s);
              }}
            >
              {
                [
                  tr("Federal tasks", "Tâches fédérales"),
                  tr("Provincial tasks", "Tâches provinciales"),
                  tr("Municipal tasks", "Tâches municipales"),
                ][i]
              }
            </button>
          ))}
        </div>
      )}
      <section id="layer4" className="layerPicker" data-layer={layer}>
        <div
          id="layers"
          className="layerButtons"
          role="group"
          aria-label={tr("Contribution layers", "Niveaux de contribution")}
        >
          {layers.map((key, i) => (
            <button
              type="button"
              key={key}
              aria-pressed={key === layer}
              onClick={() => {
                if (key === layer) return;
                const url = new URL(location.href);
                url.searchParams.set("layer", key);
                url.hash = "layers";
                history.pushState(null, "", url);
                select(key);
              }}
            >
              <span>0{i + 1}</span> {labels[i]}
            </button>
          ))}
        </div>
        {scope === "federal" ? (
          <Progress key={layer} layer={layer} />
        ) : (
          <RegionalProgress
            key={scope}
            scope={scope}
            level={layers.indexOf(layer)}
            province={province}
          />
        )}
      </section>
      {scope === "federal" ? (
        <FederalHelp />
      ) : (
        !province &&
        !municipal && (
          <div className="regionNav">
            <Link href={"/" + scope + "/"}>
              {scope === "municipal"
                ? tr("Municipal hub", "Portail municipal")
                : tr("Provincial hub", "Portail provincial")}{" "}
              →
            </Link>
            <Link href="/contributors/#local">
              {tr("Local leaderboard", "Classement local")} →
            </Link>
          </div>
        )
      )}
    </>
  );
}
