"use client";
import directory from "@/data/directory-regions.json";
import Link from "next/link";
import { useCivic, Intro } from "@/components/Civic";
import { dict, jurName } from "@/lib/i18n";

export default function Projects() {
  const { lang, tr, provinces } = useCivic();
  const projects = provinces
    // Keep verified repositories visible when the live progress feed is offline.
    .map((j) => j.repoUrl ? j : { ...j, ...directory[j.slug as keyof typeof directory] })
    .filter((j) => j.repoUrl)
    .sort(
      (a, b) =>
        Number(b.status === "Done") - Number(a.status === "Done") ||
        jurName(a.slug, a.name, lang).localeCompare(
          jurName(b.slug, b.name, lang),
          lang,
        ),
    );
  const root = "https://github.com/richardsondx/";
  return (
    <div className="wrap projectIndex">
      <Intro
        tag="GitHub"
        title={tr("Open source projects", "Projets à code source ouvert")}
        description={tr(
          "Explore federal, provincial, territorial and municipal law in Lean, along with the tools behind this site.",
          "Explorez le droit fédéral, provincial, territorial et municipal en Lean ainsi que les outils du site.",
        )}
      />
      <div className="repoFeatures">
        {[
          [
            "lean-canadian-law",
            tr("Main repository", "Dépôt principal"),
            "Lean Canadian Law",
            tr(
              "Read the federal rules in Lean, inspect the audit results and find open tasks.",
              "Consultez les règles fédérales en Lean, les audits et les tâches disponibles.",
            ),
          ],
          [
            "semantica",
            tr("Research", "Recherche"),
            "Semantica",
            tr(
              "See how the project tests whether two interpretations give different results.",
              "Découvrez comment comparer les résultats de deux interprétations.",
            ),
          ],
          [
            "steward",
            tr("Automation", "Automatisation"),
            "Steward",
            tr(
              "Explore the tool that monitors repositories and helps review contributions.",
              "Découvrez l’outil qui surveille les dépôts et facilite la révision des contributions.",
            ),
          ],
        ].map(([id, label, name, desc]) => (
          <a key={id} href={root + id}>
            <small>
              {id === "lean-canadian-law" && (
                <img src="/flags/canada.svg" width="32" alt="" />
              )}
              {label}
            </small>
            <h2>{name} ↗</h2>
            <p>{desc}</p>
          </a>
        ))}
      </div>
      <h2>{tr("Municipalities", "Municipalités")}</h2>
      <div className="repoRegions">
        <a href={root + "lean-toronto-law"}>
          <img src="/flags/toronto.svg" alt="" />
          <div>
            <strong>Toronto, Ontario ↗</strong>
            <small>lean-toronto-law</small>
          </div>
          <span>{tr("Trees · § 813-12 F", "Arbres · art. 813-12 F")}</span>
        </a>
      </div>
      <h2>{tr("Provinces and territories", "Provinces et territoires")}</h2>
      <p>
        {tr(
          "Status tracks the initial conversion to Lean. Reviews can continue after completion.",
          "L’état indique où en est la conversion initiale en Lean. Les vérifications peuvent se poursuivre ensuite.",
        )}
      </p>
      <div className="repoRegions">
        {projects.map((j) => (
          <a key={j.slug} href={j.repoUrl!}>
            <img src={"/flags/" + j.slug + ".svg"} alt="" />
            <div>
              <strong>{jurName(j.slug, j.name, lang)} ↗</strong>
              <small>{j.repoUrl!.split("/").pop()}</small>
            </div>
            <span className={j.status === "Done" ? "finished" : ""}>
              {j.status === "Done" ? "✓ " : ""}
              {dict[lang].common.jurStatus[j.status] || j.status}
            </span>
          </a>
        ))}
      </div>
      <Link href="/jurisdictions/">
        {tr(
          "View all jurisdictions, including those without a repository",
          "Voir tous les territoires et provinces, même sans dépôt",
        )}{" "}
        →
      </Link>
      <h2>{tr("Website", "Site web")}</h2>
      <div className="repoRegions">
        <a href={root + "lean-canadian-law-site"}>
          <img src="/favicon.svg" alt="" />
          <div>
            <strong>law.nshipyard.com ↗</strong>
            <small>lean-canadian-law-site</small>
          </div>
        </a>
      </div>
    </div>
  );
}
