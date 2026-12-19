"use client";
import credits from "@/data/text-credits.json";
import scoring from "@/data/regional-scoring.json";
import {
  tree,
  esa,
  type Task,
  type Evidence,
  levels,
} from "@/lib/regional-tasks";
import AvatarFaces from "./AvatarFaces";
import { useLanguage } from "./LanguageProvider";
const w = scoring.weights;
export const pointValues = [
  0,
  w.newBlock + w.perRule,
  w.liftBlock,
  w.bilingualProof,
];
export function TextCredit({
  slug,
  link = false,
  facesOnly = false,
}: {
  slug: string;
  link?: boolean;
  facesOnly?: boolean;
}) {
  const c = credits[slug as keyof typeof credits];
  const fr = useLanguage().lang === "fr";
  if (!c) return null;
  const content = (
    <span className="taskCredit">
      <AvatarFaces
        links={false}
        people={[
          {
            github: c.login,
            avatar: "https://github.com/" + c.login + ".png?size=48",
          },
        ]}
      />
      {!facesOnly && <span>
        {c.role === "claimant" && (fr ? "Réservation · " : "Claimant · ")}
        @{c.login}
      </span>}
    </span>
  );
  return link ? (
    <a href={c.url} title={c.verdict}>
      {content}
    </a>
  ) : (
    content
  );
}
export function TaskCredit({
  task,
  index,
  data,
  detail = false,
}: {
  task: Task;
  index: number;
  data?: Evidence;
  detail?: boolean;
}) {
  const fr = useLanguage().lang === "fr";
  if (!index && task.source) return <TextCredit slug={task.slug} link={detail} />;
  if (!index && task.scope === "municipal") {
    const credit = credits[task.id as keyof typeof credits];
    const receipt = data?.gates?.[task.id]?.accepted[0];
    if (credit?.role === "publisher" && "digest" in credit && (!receipt || receipt.digest === credit.digest))
      return <TextCredit slug={task.id} link={detail} />;
  }
  if (data?.publicFeed) {
    const gate = data.gates?.[task.id];
    const claim = gate?.work;
    if (claim?.layer === levels[index])
      return <span className="taskCredit"><AvatarFaces links={false} people={[{github:claim.name, avatar:claim.account.avatar}]} />@{claim.name}</span>;
    return null;
  }
  if ((task.plan || index) && task.id !== esa && task.id !== tree) {
    const gate = data?.gates?.[task.id];
    const credit =
      gate?.accepted[index] ??
      (gate?.work?.layer === levels[index] ? gate.work : null);
    if (!credit) return null;
    return (
      <span className="taskCredit">
        <AvatarFaces
          links={false}
          people={[{ github: credit.name, avatar: credit.account.avatar }]}
        />
        @{credit.name}
      </span>
    );
  }
  if ((task.id !== esa && task.id !== tree) || !index || data?.id !== task.id)
    return null;
  const accepted = data?.merged.find((m) => m.layer === levels[index]);
  const account =
    accepted?.account ??
    (!accepted && data.level === levels[index] ? data.work?.account : null);
  const name =
    accepted?.name ||
    (data?.level === levels[index] ? data.work?.name : undefined);
  return (
    <span className="taskCredit">
      {name && (
        <>
          {account ? (
            <AvatarFaces
              links={false}
              people={[{ github: account.login, avatar: account.avatar }]}
            />
          ) : (
            <b aria-hidden="true">{name[0].toUpperCase()}</b>
          )}
          @{name} ·{" "}
        </>
      )}
      +
      {accepted?.points ??
        (task.id === tree && index === 3 ? 0 : pointValues[index])}{" "}
      {fr ? "pts locaux" : "local pts"}{" "}
      {accepted ? "✓" : fr ? "après intégration" : "on merge"}
    </span>
  );
}
