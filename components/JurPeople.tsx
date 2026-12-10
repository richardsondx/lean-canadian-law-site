"use client";
import Link from "next/link";

// The contributor avatar stack for a jurisdiction, the same pattern
// as the Act by Act cards on the home page. People come from the
// live JSON: the repo's GitHub contributors, plus the claimant while
// a build is only claimed.
export default function JurPeople({ people }: { people?: { login: string; avatar: string }[] }) {
  if (!people || !people.length) return null;
  const shown = people.slice(0, 6);
  return (
    <span className="avatar-stack" style={{ marginLeft: 10, verticalAlign: "middle" }}>
      {shown.map((person, i) => (
        <Link key={person.login} className="avatar-stack-item" style={{ zIndex: shown.length - i }} href={`/a/${person.login}`} aria-label={`@${person.login}`} onClick={e => e.stopPropagation()}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="avatar-stack-img" src={person.avatar} alt={`@${person.login}`} width={40} height={40} loading="lazy" />
        </Link>
      ))}
    </span>
  );
}
