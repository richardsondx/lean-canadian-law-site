"use client";
import Link from "next/link";
import { useCivic } from "./Civic";
import { displayStatus } from "@/lib/site-data";
import { supporters } from "@/lib/data";
import { dict } from "@/lib/i18n";
import config from "@/data/challenge.json";
import AgentCopy from "./AgentCopy";

type Announcement = {
  title: string;
  titleFr: string;
  sponsor: string;
  description: string;
  descriptionFr: string;
};

export default function ChallengeBanner({
  announcement = config.upcoming,
}: {
  announcement?: Announcement | null;
}) {
  const { live, tr, lang } = useCivic();
  const current = live.challenge.current;
  const block = current?.blockId
    ? live.blocks.find((b) => b.id === current.blockId)
    : undefined;
  const active = current && block?.status !== "done" ? current : null;
  const next = current ? null : announcement;
  const building = next?.title === config.upcoming.title;
  const sponsor = active?.sponsor || next?.sponsor;
  const partner = supporters.find((x) => x.name === sponsor);
  const state = active || building ? "live" : next ? "upcoming" : "available";
  const open =
    block && displayStatus(block, live.claimsByBlock) === "unclaimed";
  const title =
    active?.title ??
    (next
      ? lang === "fr"
        ? next.titleFr
        : next.title
      : tr("What should we tackle next?", "Quel sera notre prochain défi ?"));
  return (
    <section
      className="eventBanner"
      data-state={state} data-building={building || undefined}
      aria-labelledby="event-title"
    >
      <div className="eventText">
        <div className="eventLabel">
          <span>
            {active
              ? tr("Live now", "En cours")
              : next
                ? building ? tr("LIVE", "EN COURS") : tr("Coming soon", "À venir")
                : tr("Sponsor wanted", "Commanditaire recherché")}
          </span>
          {tr("Community challenge", "Défi collectif")}
        </div>
        <h2 id="event-title">{title}</h2>
        <p>
          {active
            ? block && !open
              ? tr(
                  "Work has started. Follow the team’s progress and see what needs review.",
                  "Le travail a commencé. Suivez les progrès de l’équipe et les vérifications à faire.",
                )
              : tr(
                  "Join the challenge and help turn Canadian law into code.",
                  "Relevez le défi et aidez-nous à traduire le droit canadien en code.",
                )
            : next
              ? lang === "fr"
                ? next.descriptionFr
                : next.description
              : tr(
                  "Choose a law your community cares about. Sponsor a challenge and bring contributors together to turn it into code.",
                  "Choisissez une loi qui compte pour votre communauté. Commanditez un défi pour réunir des bénévoles et traduire cette loi en code.",
                )}
        </p>
        <Link
          className="eventButton"
          href={
            active
              ? block
                ? "/b/" + block.id + "/"
                : "/challenges/"
              : next
                ? building ? "/provincial/#provinces" : "/contribute/#agent"
                : "/sponsors/#tiers"
          }
        >
          {active
            ? block && !open
              ? tr("Follow progress", "Suivre les progrès")
              : tr("Join the challenge", "Participer au défi")
            : next
              ? building ? tr("Choose a province", "Choisir une province") : tr("Get your agent ready", "Préparer votre agent")
              : dict[lang].home.challengeNameBtn}{" "}
          →
        </Link>
        {active && block && open && (
          <div className="challenge-copy">
            <AgentCopy blockId={block.id} />
          </div>
        )}
      </div>
      <div className="eventArt">
        {next ? (
          <img src="/building-elevation.svg" alt="" />
        ) : (
          <svg
            viewBox="0 0 320 210"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
          >
            <path d="M88 28h144q0 114-72 114T88 28ZM88 46H49q0 59 65 61m118-61h39q0 59-65 61M154 142v29l-31 9v10h74v-10l-31-9v-29M70 190h180M36 22h18m-9-9v18m215 99h28m-14-14v28M47 140h24m-12-12v24" />
            <path
              stroke="#ffda7c"
              strokeWidth="5"
              d="m147 60-18 16 18 16m26-32 18 16-18 16m-8-42-10 52"
            />
          </svg>
        )}
        {sponsor && (
          <div className="eventCredit">
            {tr("Sponsored by", "Commandité par")}{" "}
            {partner ? (
              <a href={partner.link ?? partner.website}>{sponsor} ↗</a>
            ) : (
              <strong>{sponsor}</strong>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
