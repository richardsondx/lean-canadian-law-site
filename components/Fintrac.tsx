import source from "@/data/fintrac-source.json";
import { provisionUrl } from "@/lib/coverage-content";
import { useLanguage } from "./LanguageProvider";

export default function Fintrac() {
  const { lang } = useLanguage();
  return <section>
    <p><strong>{lang === "fr" ? "Texte réglementaire · règles en préparation" : "Regulation text · rules pending"}</strong></p>
    <p>{lang === "fr"
      ? "L’exemple illustre le texte de référence. Aucune règle formelle ni preuve de sens n’est publiée pour ce bloc."
      : "The example illustrates the source text. This block has no published formal rules or semantic proofs."}</p>
    <a href={`https://github.com/justicecanada/laws-lois-xml/blob/${source.commit}/${lang === "fr" ? "fra/reglements/DORS-2002-184" : "eng/regulations/SOR-2002-184"}.xml`}>
      {lang === "fr" ? "Source XML · DORS/2002-184" : "Source XML · SOR/2002-184"} ↗
    </a>
    {Object.entries(source.sections).map(([section, versions]) =>
      <section key={section} id={"section-" + section}>
        <h3><a href={provisionUrl("SOR-2002-184", section, lang)}>§ {section} · Justice Canada ↗</a></h3>
        {versions[lang].map(([level,label,text],i) =>
          <p key={i} style={{marginInlineStart: Number(level) * 16}}>{label !== section && <strong>{label} </strong>}{text}</p>)}
      </section>)}
  </section>;
}
