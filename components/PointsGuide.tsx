"use client";
import scoring from "@/data/regional-scoring.json";
import { awards } from "@/lib/points";
import s from "./PointsGuide.module.css";

function Badge({ index }: { index: number }) {
  return (
    <svg
      width="44"
      height="44"
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinejoin="round"
      strokeLinecap="round"
      aria-hidden="true"
    >
      {
        [
          <g key="block">
            <path fill="#ef884e" d="M5 14 24 4l19 10v20L24 44 5 34Z" />
            <path fill="#ffce96" d="M5 14 24 4l19 10-19 10Z" />
            <path fill="#ffa96b" d="M5 14v20l19 10V24Z" />
            <path d="m15 9 19 10v8" />
          </g>,
          <g key="check">
            <path
              fill="#80c6a6"
              d="M24 4q9 6 18 7 0 25-18 33Q6 36 6 11q9-1 18-7Z"
            />
            <path d="m15 23 6 6 12-13" strokeWidth="4" />
          </g>,
          <g key="rule">
            <path fill="#fffdf8" d="M8 5h23l7 7v31H8Z" />
            <path d="M15 14h11m-11 7h7m-7 15h6" />
            <path fill="#a59ce9" d="m23 29 15-16 6 6-15 16-8 2Z" />
            <path d="m35 17 5 5M23 29l6 6" />
          </g>,
        ][index]
      }
    </svg>
  );
}

export default function PointsGuide({
  lang,
  regional = false,
}: {
  regional?: boolean;
  lang: "en" | "fr";
}) {
  const fr = lang === "fr";
  const w = scoring.weights;
  const values = regional
    ? [w.newBlock + w.perRule, w.liftBlock, w.bilingualProof]
    : awards;
  const cards = regional
    ? fr
      ? [
          [
            "Règles",
            "100 points par bloc et 1 par règle. Chaque bloc pilote contient une règle.",
          ],
          [
            "Logique",
            "Une preuve relie la logique aux règles acceptées du bloc.",
          ],
          [
            "Sens bilingue",
            "Les deux versions sont requises. Le texte anglais seul ne rapporte aucun point.",
          ],
        ]
      : [
          [
            "Rules",
            "100 points per block plus 1 per rule. Each pilot block has one rule.",
          ],
          [
            "Logic",
            "Prove that the logic matches the accepted rules in the block.",
          ],
          [
            "Bilingual meaning",
            "Both language versions are required. English-only reviews earn no points.",
          ],
        ]
    : fr
      ? [
          [
            "Bloc rédigé",
            "Un bloc regroupe des règles sur un même sujet, par exemple les conditions pour recevoir une prestation.",
          ],
          [
            "Vérification",
            "Vous comparez le code d’un bloc déjà accepté au texte de loi et consignez vos conclusions.",
          ],
          [
            "Règle écrite",
            "Une règle traduit en code un élément de la loi, par exemple l’âge minimum pour recevoir une prestation.",
          ],
        ]
      : [
          [
            "Block written",
            "A block groups rules about one topic, like who qualifies for a benefit.",
          ],
          [
            "Check run",
            "You compare an accepted block’s code with the law and record what you find.",
          ],
          [
            "Rule written",
            "A rule turns one part of the law into code, like the minimum age for a benefit.",
          ],
        ];
  return (
    <div className={s.guide}>
      <p>
        {regional
          ? fr
            ? "Chaque intégration locale acceptée compte une fois. Le texte donne droit à une mention sans points."
            : "Each accepted local merge counts once. Text earns credit without points."
          : fr
            ? "Une fois votre bloc accepté, vous gagnez des points pour le bloc et pour chaque règle qu’il contient."
            : "When your block is accepted, you earn points for the block and for every rule in it."}
      </p>
      <div className={s.grid}>
        {cards.map(([label, description], i) => (
          <div key={i} className={s.tile}>
            <Badge index={i} />
            <div>
              <strong>
                +{values[i]} <small>{values[i] === 1 ? "pt" : "pts"}</small>
              </strong>
              <span>{label}</span>
            </div>
            <p>{description}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
