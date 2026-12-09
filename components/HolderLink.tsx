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
export default function HolderLink({ holder }: { holder: string | null }) {
  const { lang } = useLanguage();
  const u = holderUsername(holder);
  if (u && profileExists(u)) return <Link href={`/a/${u}`}>@{u}</Link>;
  if (u) return <>@{u}</>;
  return <>{holder ? holderLabel(holder, lang) : dict[lang].common.holderNone}</>;
}
