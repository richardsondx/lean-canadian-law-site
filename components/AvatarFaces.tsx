"use client";
import Link from "next/link";
import { profileExists } from "@/lib/data";

// Small overlapping contributor faces, the way the user's reference
// image shows them: up to four round avatars, then a plain grey circle
// with the count of the rest. Used on block cards everywhere, so a
// block shows the same faces on every page.
export default function AvatarFaces({
  people,
  max = 4,
  links = true,
}: {
  people: { github: string; avatar: string }[];
  max?: number;
  links?: boolean;
}) {
  if (!people.length) return null;
  const shown = people.slice(0, max);
  const rest = people.length - shown.length;
  return (
    <span
      className="avatar-faces"
      aria-label={people.map((p) => "@" + p.github).join(", ")}
    >
      {shown.map((p, i) => {
        const img = (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            className="avatar-face-img"
            src={p.avatar}
            alt={`@${p.github}`}
            width={24}
            height={24}
            loading="lazy"
            onError={(e) => {
              e.currentTarget.hidden = true;
            }}
          />
        );
        // A face links to its profile only when that profile page
        // exists (the profileExists guard); otherwise it is a plain
        // face, never a dead link.
        return links && profileExists(p.github) ? (
          <Link
            key={p.github}
            className="avatar-face"
            style={{ zIndex: shown.length - i }}
            href={`/a/${p.github}`}
            title={`@${p.github}`}
            onClick={(e) => e.stopPropagation()}
          >
            <span aria-hidden="true">{p.github[0]?.toUpperCase()}</span>
            {img}
          </Link>
        ) : (
          <span
            key={p.github}
            className="avatar-face"
            style={{ zIndex: shown.length - i }}
            title={`@${p.github}`}
          >
            <span aria-hidden="true">{p.github[0]?.toUpperCase()}</span>
            {img}
          </span>
        );
      })}
      {rest > 0 && (
        <span className="avatar-face avatar-face-more" style={{ zIndex: 0 }}>
          +{rest}
        </span>
      )}
    </span>
  );
}
