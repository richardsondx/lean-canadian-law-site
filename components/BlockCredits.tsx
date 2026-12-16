import AvatarFaces from "@/components/AvatarFaces";
import PrBadge from "@/components/PrBadge";

export default function BlockCredits({
  names,
  pr,
  check,
  role,
}: {
  names: (string | null | undefined)[];
  pr?: number | null;
  check?: boolean;
  role?: string | null;
}) {
  const people = Array.from(new Set(names.filter((n): n is string => !!n))).map(
    (github) => ({
      github,
      avatar: "https://github.com/" + github + ".png?size=64",
    }),
  );
  return (
    <div className="credits">
      {role && people[0] && (
        <small>
          @{people[0].github} · {role}
        </small>
      )}
      <div>
        <AvatarFaces people={people} />
        {pr && <PrBadge n={pr} check={check} />}
      </div>
    </div>
  );
}
