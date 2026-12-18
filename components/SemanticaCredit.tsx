import { useLanguage } from "./LanguageProvider";

export default function SemanticaCredit() {
  const fr = useLanguage().lang === "fr";
  return <a className="semanticaCredit" href="https://github.com/richardsondx/semantica"
    title={fr ? "Semantica vérifie la correspondance avec une interprétation donnée." :
      "Semantica checks the rule against a stated interpretation."}>
    {fr ? "Propulsé par Semantica" : "Powered by Semantica"} ↗
  </a>;
}
