"use client";
import { displayDate } from "@/lib/toronto.mjs";
import { useEvidence } from "../Evidence";
import { RankTabs, useRankScope } from "../RankTabs";
import credits from "@/data/text-credits.json";
import { jurName } from "@/lib/i18n";
import { cityName } from "../Regions";
import { allTasks, tree } from "@/lib/regional-tasks";
import { rankings } from "../RegionalRanks";
import Link from "next/link";
import { useLanguage } from "@/components/LanguageProvider";
import { boardEntries, blocks } from "@/lib/data";
import { useSiteData, rankedPersons } from "@/lib/site-data";
import { dict, fill, blockTitle } from "@/lib/i18n";
export default function ProfileView({
  username,
  children,
}: {
  username: string;
  children?: React.ReactNode;
}) {
  const { lang } = useLanguage();
  const t = dict[lang].profile;
  const e = boardEntries.find((x) => x.github === username) ?? {
    github: username,
    credits: [],
    activity: [],
  };
  const blockName = (id: string) => {
    const b = blocks.find((x) => x.id === id);
    return b ? blockTitle(b.id, b.title, lang) : id;
  };
  const fmtDate = (d: string) =>
    displayDate(d, lang === "fr" ? "fr-CA" : "en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  // The latest state from the live JSON, so this page never waits for
  // a rebuild to show a new claim, pull request, or merge.
  const live = useSiteData();
  const province = useEvidence(),
    city = useEvidence(tree);
  const { scope, select } = useRankScope();
  const fr = lang === "fr",
    federal = rankedPersons(live);
  const ranked = rankings(scope, federal, province.data, city.data);
  const showFederal = scope === "overall" || scope === "federal";
  const builders = Object.entries(credits).filter(
    ([, c]) => c.role === "builder" && c.login === username,
  );
  const provinceName = (slug: string) =>
    jurName(
      slug,
      live.jurisdictions.find((j) => j.slug === slug)?.name ?? slug,
      lang,
    );
  const tasks = allTasks(fr);
  const places = (data: typeof province.data) => [
    ...new Set(
      data?.merged
        .filter((m) => m.account?.login === username)
        .map(() => tasks.find((t) => t.id === data.id)?.slug)
        .filter((s): s is string => !!s),
    ),
  ];
  const provinces = [
    ...new Set([
      ...places(province.data),
      ...builders.map(([slug]) => slug).filter((s) => s !== "federal"),
    ]),
  ];
  const publications = tasks.filter((task) => {
    const credit = credits[task.id as keyof typeof credits];
    return task.scope === "municipal" && credit?.role === "publisher" && credit.login === username;
  });
  const municipalities = [...new Set([...places(city.data), ...publications.map(t => t.slug)])];
  const visiblePublications = scope === "overall" || scope === "municipal" ? publications : [];
  const hasFederal =
    federal.some((p) => p.github === username && p.landed) ||
    live.contributors?.some(
      (c) =>
        c.login === username && (c.landed.mergedPrs.length || c.landed.commits),
    ) ||
    builders.some(([s]) => s === "federal");
  const visibleCredits = builders.filter(
    ([s]) =>
      scope === "overall" ||
      scope === (s === "federal" ? "federal" : "provincial"),
  );
  const badges = [
    ...(hasFederal
      ? [
          {
            key: "federal" as const,
            label: fr ? "Fédéral" : "Federal",
            flag: "canada",
            place: "Canada",
          },
        ]
      : []),
    ...(provinces.length
      ? [
          {
            key: "provincial" as const,
            label: "Provincial",
            flag: provinces[0],
            place:
              provinceName(provinces[0]) +
              (provinces.length > 1 ? " +" + (provinces.length - 1) : ""),
          },
        ]
      : []),
    ...municipalities.map((city) => ({
      key: "municipal" as const,
      label: "Municipal",
      flag: city,
      place: cityName(city),
    })),
  ];
  const layerLabel: Record<string, string> = fr
    ? { rules: "Règles", logic: "Logique", meaning: "Sens" }
    : { rules: "Rules", logic: "Logic", meaning: "Meaning" };
  const taskName = (id: string) => {
    const task = tasks.find((t) => t.id === id);
    return task
      ? (task.scope === "municipal"
          ? cityName(task.slug)
          : provinceName(task.slug)) +
          " · " +
          task.title
      : id;
  };
  const person = ranked.find((p) => p.github === username);
  const liveMerged =
    live.contributors?.find((c) => c.login === username)?.landed.mergedPrs ??
    [];
  const liveOpen = live.submissions.open.filter((p) => p.author === username);
  const liveClaims = live.submissions.claims.filter(
    (c) => c.author === username,
  );
  const liveHeld = live.blocks.filter(
    (b) => (b.holder ?? "").replace(/\s*\([^)]*\)\s*$/, "").trim() === username,
  );
  return (
    <div className="wrap contributorProfile">
      <div className="hero hero-compact">
        <p className="eyebrow">{t.eyebrow}</p>
        <div className="profile-head">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className="avatar-lg"
            src={
              person?.avatar || `https://github.com/${e.github}.png?size=192`
            }
            alt={`@${e.github}`}
            width={84}
            height={84}
          />
          <h1>@{e.github}</h1>
        </div>
        <p className="lead">
          <a
            href={`https://github.com/${e.github}`}
            target="_blank"
            rel="noreferrer"
          >
            {fill(t.onGithub, { github: e.github })}
          </a>
        </p>
      </div>
      {badges.length > 0 && (
        <section className="earnedBadges">
          <h2 className="kicker">
            {fr ? "Badges de contribution" : "Contribution badges"}
          </h2>
          <div>
            {badges.map((b) => (
              <button
                key={b.flag}
                data-scope={b.key}
                onClick={() => select(b.key)}
              >
                <span className="medal" aria-hidden="true">
                  <img src={"/flags/" + b.flag + ".svg"} alt="" />
                </span>
                <span>
                  <strong>{b.label}</strong>
                  <small>{b.place}</small>
                </span>
              </button>
            ))}
          </div>
        </section>
      )}
      <section className="profileSummary">
        <RankTabs scope={scope} select={select} />
        <div className="profile-stats">
          <div className="card">
            <div className="stat-num">
              {(person?.points ?? 0).toLocaleString(lang + "-CA")}
            </div>
            <div className="stat-label">
              {dict[lang].contributors.colPoints}
              {person?.landed && <span> · #{ranked.indexOf(person) + 1}</span>}
            </div>
          </div>
          <div className="card">
            <div className="stat-num">{person?.written ?? 0}</div>
            <div className="stat-label">
              {dict[lang].contributors.colBlocks}
            </div>
          </div>
          <div className="card">
            <div className="stat-num">
              {(person?.checked ?? 0) + (person?.judge ?? 0)}
            </div>
            <div className="stat-label">
              {dict[lang].contributors.colChecks}
            </div>
          </div>
          <div className="card">
            <div className="stat-num">{person?.rules ?? 0}</div>
            <div className="stat-label">{dict[lang].contributors.colRules}</div>
          </div>
        </div>
      </section>
      <section className="block">
        <p className="kicker">{t.creditsKicker}</p>
        <h2>{t.creditsH2}</h2>
        <ul className="credit-list">
          {person?.local?.map((m) => (
            <li key={m.id + m.sha}>
              <a href={"/tasks/" + m.id + "/?layer=" + m.layer + "#agent"}>
                {taskName(m.id)} · {layerLabel[m.layer]}
              </a>{" "}
              ·{" "}
              {m.points
                ? "+" + m.points + " pts"
                : fr
                  ? "Sans points"
                  : "No points"}
            </li>
          ))}
          {visiblePublications.map(task => (
            <li key={task.id}>
              <a href={credits[task.id as keyof typeof credits].url}>
                {cityName(task.slug)} · {task.title} · {fr ? "Publication de la source" : "Source publication"} ↗
              </a>
            </li>
          ))}
          {visibleCredits.map(([slug, c]) => (
            <li key={slug}>
              <a href={c.url}>
                {slug === "federal" ? "Canada" : provinceName(slug)} ·{" "}
                {fr ? "Indexation du texte" : "Text indexing"} ↗
              </a>
            </li>
          ))}
          {!person?.local?.length &&
            !visibleCredits.length &&
            !visiblePublications.length &&
            !(showFederal && e.credits.length) && <li>{t.noActivity}</li>}
          {showFederal &&
            e.credits.map((cr, i) => (
              <li key={i}>
                {lang === "fr" ? cr.fr : cr.en}{" "}
                <Link href={`/b/${cr.blockId}`}>{blockName(cr.blockId)}</Link>
              </li>
            ))}
        </ul>
      </section>
      <section className="block">
        {showFederal &&
          (children ?? (
            <>
              {" "}
              <p className="kicker">{t.activityKicker}</p>
              <h2>{t.activityH2}</h2>
              {e.activity.length === 0 ? (
                <p className="sub">{t.noActivity}</p>
              ) : (
                <ul className="activity-list">
                  {e.activity.map((a, i) => (
                    <li key={i}>
                      {a.date ? (
                        <span className="activity-date">
                          {fmtDate(a.date)}:{" "}
                        </span>
                      ) : null}
                      {lang === "fr" ? a.fr : a.en}{" "}
                      <Link href={`/b/${a.blockId}`}>
                        {blockName(a.blockId)}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
              {(liveMerged.length > 0 ||
                liveOpen.length > 0 ||
                liveClaims.length > 0 ||
                liveHeld.length > 0) && (
                <>
                  <h3 style={{ marginTop: 34 }}>
                    {lang === "fr"
                      ? "Le plus récent, depuis GitHub."
                      : "The latest, from GitHub."}
                  </h3>
                  <ul className="activity-list" style={{ marginTop: 12 }}>
                    {liveHeld.map((b) => (
                      <li key={"h" + b.id}>
                        {lang === "fr" ? "Détient" : "Holds"}{" "}
                        <Link href={`/b/${b.id}`}>{blockName(b.id)}</Link>{" "}
                        <span className="muted">({b.status})</span>
                      </li>
                    ))}
                    {liveMerged.map((p) => (
                      <li key={"m" + p.number}>
                        <a href={p.url}>
                          #{p.number} {p.title}
                        </a>{" "}
                        <span className="muted">
                          ({lang === "fr" ? "fusionné" : "merged"}
                          {p.mergedAt ? ` ${fmtDate(p.mergedAt)}` : ""})
                        </span>
                      </li>
                    ))}
                    {liveOpen.map((p) => (
                      <li key={"o" + p.number}>
                        <a href={p.url}>
                          #{p.number} {p.title}
                        </a>{" "}
                        <span className="muted">
                          ({lang === "fr" ? "ouvert" : "open"})
                        </span>
                      </li>
                    ))}
                    {liveClaims.map((c) => (
                      <li key={"c" + c.number}>
                        <a href={c.url}>
                          {lang === "fr" ? "Réservation" : "Claim"} #{c.number}
                        </a>{" "}
                        <span className="muted">
                          (
                          <Link href={`/b/${c.block}`}>
                            {blockName(c.block ?? "")}
                          </Link>
                          )
                        </span>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </>
          ))}
        <p className="sub" style={{ marginTop: 24 }}>
          <Link href={"/contributors/?scope=" + scope + "#local"}>
            {t.backBoard}
          </Link>
        </p>
      </section>
    </div>
  );
}
