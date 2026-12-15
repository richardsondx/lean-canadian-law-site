"use client";
import ReviewModels from "../ReviewModels";
import Link from "next/link";
import { useState } from "react";
import { useLanguage } from "../LanguageProvider";
import { useCivic } from "../Civic";
import { useSiteData } from "@/lib/site-data";
import { CHECK_GOAL, checksRun, checkProgress } from "@/lib/checks";
import { blockTitle, actLabel } from "@/lib/i18n";

export default function ChecksView() {
  const { lang } = useLanguage();
  const { tr } = useCivic();
  const site = useSiteData();
  const [query, setQuery] = useState("");
  const rows = site.blocks.filter(b => b.status === "done").map(b => ({
    block: b, id: b.id, title: blockTitle(b.id, b.title, lang),
    act: actLabel(b.act, lang), count: checksRun(site, b),
  })).filter(row => [row.title, row.act, row.id].join(" ").toLowerCase().includes(query.trim().toLowerCase()))
    .sort((a, b) => a.count - b.count);
  const search = tr("Search by block or Act", "Rechercher un bloc ou une loi");
  return (
    <div className="wrap checkList">
      <Link href="/contribute/">← {tr("Contribute", "Contribuer")}</Link>
      <h1>{tr("Find a block to check", "Choisir un bloc à vérifier")}</h1>
      <p>{tr(
        `The writing is done. Pick a block and copy its instructions into your coding agent. No claim needed. We aim for ${CHECK_GOAL} checks per block and welcome more, especially from a model family that hasn’t checked the block yet.`,
        `La rédaction est terminée. Choisissez un bloc et copiez les consignes dans votre agent de programmation. Aucune réservation requise. Nous visons ${CHECK_GOAL} vérifications par bloc. Les suivantes restent utiles, surtout avec une autre famille de modèles.`
      )}</p>
      <input type="search" aria-label={search} placeholder={search} value={query} onChange={e => setQuery(e.target.value)} />
      <p role="status">{rows.length} {tr("blocks · Fewest checks first", "blocs · Les moins vérifiés en premier")}</p>
      {rows.map(row => (
        <article className="checkRow" key={row.id}>
          <div><small>{row.act}</small><h2>{row.title}</h2>
            <ReviewModels block={row.block} count={row.count} />
          </div>
          <span>{checkProgress(row.count, lang)}</span>
          <Link className="btn" prefetch={false} href={`/b/${row.id}/judge/#agent`} aria-label={tr("Run a check", "Vérifier") + " — " + row.title}>
            {tr("Run a check", "Vérifier")} →
          </Link>
        </article>
      ))}
    </div>
  );
}
