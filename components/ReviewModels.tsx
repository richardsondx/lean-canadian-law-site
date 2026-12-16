import { torontoDay } from "@/lib/toronto.mjs";
import { reviewRecords } from "@/lib/checks";
import type { Block } from "@/lib/claims";
import { useLanguage } from "./LanguageProvider";

// Reviewer descriptions often name the drafter or an earlier judge later on.
// Prefer the explicit model, then look only at the lead reviewer attribution.
function reviewer(value: unknown) {
  if (!value || typeof value !== "object") return null;
  const record = value as Record<string, unknown>;
  const field = (key: string) => typeof record[key] === "string" ? record[key].trim() : "";
  const model = field("model") || field("modelFamily");
  const who = field("who");
  const attribution = model || who.split(/\b(?:judging|against|drafter and|the drafter was|the escalating)\b/i)[0];
  const family = attribution.match(/\b(claude|gpt|gemini|grok|muse|llama|qwen|deepseek|mistral)\b/i)?.[0];
  return {
    family: family && (family.toLowerCase() === "gpt" ? "GPT" : family[0].toUpperCase() + family.slice(1).toLowerCase()),
    text: [model, who].filter(Boolean).join(" · "),
    date: torontoDay(field("date")),
  };
}

export default function ReviewModels({ block, count }: { block: Block; count: number }) {
  const fr = useLanguage().lang === "fr";
  if (!count) return null;
  const records = reviewRecords(block).map(reviewer).filter(r => r !== null);
  const families = [...new Set(records.map(r => r.family).filter(Boolean))];
  const missing = fr ? "Modèle non précisé" : "Model unspecified";
  if (!records.length) return <small className="reviewModels">{missing}</small>;
  return (
    <details className="reviewModels">
      <summary>
        {families.length
          ? (fr ? "Familles de modèles" : "Model families") + " · " + families.join(", ")
          : (fr ? "Détails des vérifications" : "Review details")}
      </summary>
      <p>{fr ? "Si possible, choisissez une autre famille de modèles." : "If you can, choose a model family that hasn’t checked this block yet."}</p>
      {records.map((r, index) => (
        <p key={index}><strong>{r.date} · {r.family || missing}</strong><br />{r.text}</p>
      ))}
    </details>
  );
}
