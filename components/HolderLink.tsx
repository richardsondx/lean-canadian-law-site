"use client";
import Link from "next/link";
import { useLanguage } from "@/components/LanguageProvider";
import { holderUsername, profileExists } from "@/lib/data";
import { dict, holderLabel } from "@/lib/i18n";

// A block holder, shown the same way everywhere on the site: @username
// linking to that person's contributor page here, or plain text when the
// holder is not a username. No holder at all reads "none" (FR: "aucun").
// The link is made only when the contributor page exists (the person is
// on the leaderboard): a first-time holder has no page yet, and a link
// to a missing page would 404. Same guard as the showcase builder link.
// With `avatar`, the holder's GitHub avatar stands beside the name, the
// way the leaderboard and the contributor lists show a person.
export default function HolderLink({ holder, avatar = false }: { holder: string | null; avatar?: boolean }) {
  const { lang } = useLanguage();
  const u = holderUsername(holder);
  if (u) {
    const name = profileExists(u) ? <Link href={`/a/${u}`}>@{u}</Link> : <>@{u}</>;
    if (!avatar) return name;
    return (
      <span style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="avatar" src={`https://github.com/${u}.png?size=64`} alt={`@${u}`} width={34} height={34} loading="lazy" />
        {name}
      </span>
    );
  }
  return <>{holder ? holderLabel(holder, lang) : dict[lang].common.holderNone}</>;
}
