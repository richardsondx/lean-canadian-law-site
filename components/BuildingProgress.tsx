import CityProgress from "./CityProgress";
import Link from "next/link";
import { blocks, levels, taskLink } from "@/lib/regional-tasks";
import { useCivic } from "./Civic";

export default function BuildingProgress() {
  const { lang, tr, live } = useCivic();
  const topics = blocks(lang === "fr", "base", "nbc").sort(
    (a, b) => Number(a.code) - Number(b.code),
  );
  const labels = [tr("Text", "Texte"), tr("Rules", "Règles"), tr("Logic", "Logique"), tr("Meaning", "Sens")];
  const hub = "/national-building-code/";
  return (
    <><section id="building-codes" className="codeProgress panel" aria-labelledby="code-title">
      <div className="codeDrawing" aria-hidden="true" />
      <div className="codeDetails">
        <p className="kicker">{tr("Building codes", "Codes du bâtiment")}</p>
        <h2 id="code-title">{tr("National Building Code", "Code national du bâtiment")}</h2>
        {topics.map(topic => {
          const gate = live.regionalGates?.[topic.id];
          const next = gate?.work?.layer ?? gate?.next;
          const index = next ? levels.indexOf(next) : -1;
          return (
            <Link key={topic.id} className="codeTopic" href={index < 0 ? hub : taskLink(topic, index, "nbc")}>
              <div className="codeName">
                <strong>{tr("Part", "Partie")} {topic.code} · {topic.title}</strong>
                <span>{gate ? tr(`${gate.accepted.length} of ${levels.length} complete`, `${gate.accepted.length} sur ${levels.length} terminés`) : tr("Status unavailable", "État indisponible")}</span>
              </div>
              {gate && <div className="codeStages">
                {levels.map((level, i) => {
                  const done = gate.accepted.some(review => review.layer === level);
                  const active = gate.work?.layer === level;
                  const ready = gate.next === level;
                  return (
                    <span key={level} className={done ? "done" : active || ready ? "next" : ""}>
                      {done && "✓ "}{labels[i]}
                      {active ? tr(" · Active", " · En cours") : ready ? tr(" · Open", " · Libre") : ""}
                    </span>
                  );
                })}
              </div>}
            </Link>
          );
        })}
        <Link className="btn" href={hub}>{tr("View building code tasks", "Voir les tâches du code")} →</Link>
      </div>
    </section><CityProgress /></>
  );
}
