"use client";
import { displayDate } from "@/lib/toronto.mjs";
import Link from "next/link";
import CopyBox from "@/components/CopyBox";
import { useCivic, Intro } from "../Civic";
import { useEffect, useState } from "react";
import { auditCorrections, fixedFindings, siteConfig } from "@/lib/data";

import { dict, blockTitle, jurName } from "@/lib/i18n";

export default function ReportView() {
  const { lang, live, tr } = useCivic();
  const { jurisdictions, findings, blocks } = live;
  const t = dict[lang].report;
  const [params, set] = useState(new URLSearchParams());
  useEffect(() => {
    set(new URLSearchParams(location.search));
    if (location.hash === "#corrections") {
      document.querySelector("#corrections")?.setAttribute("open", "");
    }
  }, []);
  const block = blocks.find((b) => b.id === params.get("block"));
  const rule = block ? params.get("rule")?.slice(0, 100) : null;
  const selected = jurisdictions.find(
    (j) => j.slug === (block ? "federal" : params.get("jur")),
  );
  const topic = block
    ? [blockTitle(block.id, block.title, lang), rule]
        .filter(Boolean)
        .join(" · ")
    : "";
  const source = block
    ? siteConfig.domain +
      "/library/?block=" +
      block.id +
      (rule ? "&rule=" + encodeURIComponent(rule) : "")
    : "";
  const reportHref = (slug: string, repo: string) => {
    const url = new URL(repo + "/issues/new");
    if (slug !== "british-columbia")
      url.searchParams.set(
        "template",
        slug === "federal" ? "finding.md" : "defect-report.md",
      );
    if (topic && slug === "federal")
      url.searchParams.set("title", "[" + block!.id + "] " + topic);
    return url.href;
  };
  const corrections = fixedFindings(findings);
  const fmtDate = (d: string) =>
    displayDate(d,
      lang === "fr" ? "fr-CA" : "en-US",
      { year: "numeric", month: "long", day: "numeric" },
    );
  return (
    <div className="wrap reporting">
      <Intro
        tag={tr("Contribute", "Contribuer")}
        title={tr("Report a problem", "Signaler un problème")}
        description={tr(
          "Choose where the law applies. On GitHub, include the section, what looks wrong and a link to the source. Reports are public. Leave out personal details.",
          "Choisissez le territoire concerné. Sur GitHub, précisez l’article, le problème et le lien vers la source. Les signalements sont publics. Omettez les renseignements personnels.",
        )}
      />
      {selected && (
        <section className="reportFocus">
          <div>
            <small>{jurName(selected.slug, selected.name, lang)}</small>
            <h3>
              {topic || tr("Selected jurisdiction", "Territoire sélectionné")}
            </h3>
            {source && (
              <CopyBox
                compact
                text={source}
                label={tr(
                  "Include this link in your report",
                  "Joignez ce lien au signalement",
                )}
              />
            )}
          </div>
          {selected.repoUrl ? (
            <a
              className="btn"
              href={reportHref(selected.slug, selected.repoUrl)}
            >
              {tr("Continue on GitHub", "Continuer sur GitHub")} ↗
            </a>
          ) : (
            <Link href={"/jurisdictions/" + selected.slug + "/"}>
              {tr("Check availability", "Vérifier la disponibilité")} →
            </Link>
          )}
        </section>
      )}
      <div className="reportHeading">
        <h2>{tr("By jurisdiction", "Par territoire")}</h2>
        <Link href="/findings/">
          {tr("Already reported?", "Déjà signalé ?")} →
        </Link>
      </div>
      <table className="compactGrid">
        <thead>
          <tr>
            <th>{tr("Jurisdiction", "Territoire")}</th>
            <th>{tr("Project", "Projet")}</th>
            <th>{tr("Report", "Signaler")}</th>
          </tr>
        </thead>
        <tbody>
          {jurisdictions.map((j) => (
            <tr
              key={j.slug}
              id={"jur-" + j.slug}
              className={j === selected ? "picked" : ""}
            >
              <td>
                <Link href={"/jurisdictions/" + j.slug + "/"}>
                  {jurName(j.slug, j.name, lang)}
                </Link>
              </td>
              <td>
                {j.repoUrl ? (
                  <a href={j.repoUrl}>{j.repoUrl.split("/").pop()} ↗</a>
                ) : (
                  "—"
                )}
              </td>
              <td>
                {j.repoUrl ? (
                  <a href={reportHref(j.slug, j.repoUrl)}>
                    {tr("Open issue", "Signaler")} ↗
                  </a>
                ) : (
                  <span>{tr("Unavailable", "Indisponible")}</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <details>
        <summary>
          {tr("Check a finding with your agent", "Vérifier avec votre agent")}
        </summary>
        <CopyBox
          text={
            "Read " +
            siteConfig.domain +
            "/report.txt and follow it. " +
            (selected?.repoUrl ? "Repository " + selected.repoUrl + " " : "") +
            (source ? "Review " + source + " " : "") +
            "Check the evidence and prepare a draft for my review."
          }
        />
        <a href="/report.txt">
          {tr(
            "Read the full reporting instructions",
            "Lire le protocole complet",
          )}{" "}
          ↗
        </a>
      </details>
      <details>
        <summary>
          {tr("What happens after I report it?", "Et après le signalement ?")}
        </summary>
        <p>
          {tr(
            "Contributors check the evidence. A confirmed finding becomes a task, and the reporter gets the first opportunity to fix it.",
            "Les bénévoles vérifient les preuves. Une anomalie confirmée devient une tâche et la personne qui l’a signalée a la priorité pour la corriger.",
          )}
        </p>
        <Link href="/findings/">{t.boardLink} →</Link>
      </details>
      <details id="corrections">
        <summary>
          {tr("Corrections", "Corrections")} · {corrections.length + auditCorrections.length}
        </summary>
        {auditCorrections.map(event => (
          <article key={event.id}>
            <h3>{fmtDate(event.date)} · {event.title[lang]}</h3>
            <p>{event.body[lang]}</p>
            <Link href={"/contribute/#" + event.id}>{tr("View history", "Historique")} →</Link>
          </article>
        ))}
        {corrections.length ? (
          <table>
            <thead>
              <tr>
                <th>{t.corrThDate}</th>
                <th>{t.corrThWhat}</th>
                <th>{t.corrThWhere}</th>
                <th>{t.corrThBy}</th>
                <th>{t.corrThFix}</th>
              </tr>
            </thead>
            <tbody>
              {corrections.map((f) => (
                <tr key={f.id}>
                  <td data-label={t.corrThDate}>{fmtDate(f.fixDate!)}</td>
                  <td data-label={t.corrThWhat}>
                    {lang === "fr" ? f.claim.fr : f.claim.en}
                  </td>
                  <td data-label={t.corrThWhere}>
                    <a href={f.repoUrl}>{f.repo}</a> · {f.jurisdiction}
                  </td>
                  <td data-label={t.corrThBy}>
                    <span className="contributor-cell">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        className="avatar"
                        src={`https://github.com/${f.fixedBy}.png?size=64`}
                        alt={`@${f.fixedBy}`}
                        width={34}
                        height={34}
                        loading="lazy"
                      />
                      <Link href={`/a/${f.fixedBy}`}>@{f.fixedBy}</Link>
                    </span>
                  </td>
                  <td data-label={t.corrThFix}>
                    {f.fixUrl ? (
                      <a href={f.fixUrl}>{t.corrFixLink}</a>
                    ) : (
                      t.corrFixLink
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : auditCorrections.length ? null : (
          <div className="card">
            <p style={{ margin: 0 }}>{t.correctionsEmpty}</p>
          </div>
        )}
      </details>
    </div>
  );
}
