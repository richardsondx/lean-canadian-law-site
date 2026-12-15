"use client";
import { useLanguage } from "./LanguageProvider";
import history from "@/data/law-dates.json";

type Source = { date: string | null; path: string; sha256: string; status: string };
type Pair = { en?: Source; fr?: Source };
type Law = { baseline: Pair; candidate: Pair };
type Block = {
  code: string;
  review: string[];
  reviews: { date: string | null; citesBaseline: boolean }[];
  dependencies: Record<string, string[]>;
};
const laws: Record<string, Law> = history.laws;
const blocks: Record<string, Block> = history.blocks;
const xml = "https://github.com/justicecanada/laws-lois-xml/blob/";

export function LawHistory({ code, blockId, evidenceOnly }: { code: string; blockId?: string; evidenceOnly?: boolean }) {
  const { lang } = useLanguage();
  const t = (en: string, fr: string) => lang === "fr" ? fr : en;
  const block = blockId ? blocks[blockId] : undefined;
  const chapter = block?.code ?? code;
  const law = laws[chapter];
  if (!law || (blockId && !block))
    return blockId ? <small>{t("Source snapshot pending", "Version source à confirmer")}</small> : null;

  const events = history.events.filter(e => e.code === chapter);
  const repeal = events.find(e => e.kind === "repeal");
  const { en, fr } = law.baseline;
  const changed = en?.sha256 !== law.candidate.en?.sha256 || fr?.sha256 !== law.candidate.fr?.sha256;
  const mismatch = [law.baseline, law.candidate].some(pair =>
    !pair.en?.date || pair.en.date !== pair.fr?.date || pair.en.status !== pair.fr.status);
  const reviews = [...(block?.reviews ?? [])].sort((a,b) => (b.date ?? "").localeCompare(a.date ?? ""));
  const latest = reviews[0];
  const summary = [
    repeal ? t("Repealed", "Abrogée") + " · " + repeal.date :
      t("Source snapshot", "Version source") + " · " + (en?.date ?? "—"),
    mismatch && t("Check EN/FR versions", "Vérifier les versions EN/FR"),
    latest?.date && t("Last review", "Dernier examen") + " · " + latest.date,
    block && !latest?.citesBaseline && t("Review snapshot unconfirmed", "Version examinée à confirmer"),
    block?.review.length ? t("Review required", "Examen requis") :
      changed && (block ? t("Source updated · no tracked change", "Source mise à jour · aucun changement suivi")
        : t("Source updated", "Source mise à jour")),
  ].filter(Boolean).join(" · ");
  const reasons = block?.review.map(reason => reason
    .replace("check-status", t("Confirm legal status", "Confirmer le statut juridique"))
    .replace("scope-unmapped", t("Confirm scope", "Confirmer le champ d’application"))
    .replace("source-missing", t("Missing source", "Source manquante"))
    .replace("language-mismatch", t("EN/FR mismatch", "Écart EN/FR"))
    .replace(/^(en|fr):(?:check-)?/, (_, language) => language.toUpperCase() + " § "));
  const sources = [chapter, ...Object.keys(block?.dependencies ?? {})].map(key => {
    const item = laws[key];
    const pins = item ? [history.baseline, history.candidate].slice(0,
      JSON.stringify(item.baseline) === JSON.stringify(item.candidate) ? 1 : 2) : [];
    return pins.map(pin => {
      const pair = pin === history.baseline ? item.baseline : item.candidate;
      return <p key={key + pin}>{key} · {pin === history.baseline ? t("Baseline", "Référence") : t("Update", "Mise à jour")}
        {Object.entries(pair).map(([language, source]) => {
          const label = language.toUpperCase() + " " + source.date;
          return <span key={language}> · <a href={xml + pin + "/" + source.path}>{label} ↗</a></span>;
        })}
      </p>;
    });
  });
  return <details className="lawHistory" key={blockId ?? chapter}>
    <summary>{evidenceOnly ? t("Repeal date and source files", "Date d’abrogation et fichiers sources") : summary + " · " + t("View history", "Historique")}</summary>
    {events.filter(event => !evidenceOnly || event.kind !== "correction").map(event => <p key={event.id}><strong>{event.date} · {event.title[lang]}</strong><br />
      {event.body[lang]} <a href={event.source}>{t("Source", "Source")} ↗</a></p>)}
    {sources}
    {evidenceOnly && <a href="https://github.com/richardsondx/lean-canadian-law/blob/main/results/historical-differences.csv">
      {t("Excluded audit entries (CSV)", "Signalements écartés (CSV)")} ↗
    </a>}
    {block && <>
      {!!block.review.length && <p>{t("Check source status or section", "Vérifier le statut ou l’article")} · {reasons?.join(", ")}</p>}
      <p>{t("The comparison covers mapped sections and direct references. A review date records when someone examined the rules.",
        "La comparaison couvre les articles recensés et les renvois directs. Les dates indiquent les examens réalisés.")}</p>
      {reviews.map((run,i) => <div key={i}>{run.date} · {run.citesBaseline ?
        t("Review cites baseline", "Examen citant la version de référence") :
        t("Review snapshot unconfirmed", "Version examinée à confirmer")}</div>)}
    </>}
  </details>;
}
