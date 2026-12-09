"use client";
import Link from "next/link";
import { useLanguage } from "@/components/LanguageProvider";
import { holderUsername } from "@/lib/data";
import { dict, holderLabel } from "@/lib/i18n";

// A block holder, shown the same way everywhere on the site: @username
// linking to that person's contributor page here, or plain text when the
// holder is not a username. No holder at all reads "none" (FR: "aucun").
export default function HolderLink({ holder }: { holder: string | null }) {
  const { lang } = useLanguage();
  const u = holderUsername(holder);
  if (u) return <Link href={`/a/${u}`}>@{u}</Link>;
  return <>{holder ? holderLabel(holder, lang) : dict[lang].common.holderNone}</>;
}
