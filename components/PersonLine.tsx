"use client";
import Link from "next/link";
import { profileExists } from "@/lib/data";

// One person, named: avatar, @username, and a short line saying what
// they did (wrote the rules, holds the claim, lifted this block). The
// cards show faces in a stack already; this line names the one person
// whose role matters for the card, so a face is never left ambiguous.
// With links off (the card itself is a link), the name is plain text.
export default function PersonLine({ github, role, links = true }: { github: string; role?: string | null; links?: boolean }) {
  const name = links && profileExists(github)
    ? <Link href={`/a/${github}`}>@{github}</Link>
    : <span>@{github}</span>;
  return (
    <span className="person-line">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`https://github.com/${github}.png?size=64`} alt={`@${github}`} width={22} height={22} loading="lazy" />
      <span className="person-name">{name}</span>
      {role ? <span className="person-role">{role}</span> : null}
    </span>
  );
}
