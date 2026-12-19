import NationalCode from "@/components/NationalCode";
import { pageMeta } from "@/lib/meta";

export const metadata = pageMeta(
  "/national-building-code",
  "National Building Code · Lean Canadian Law",
  "Review shared model code provisions and follow the provincial and municipal tasks that depend on them.",
);
export default function Page() {
  return <NationalCode />;
}
