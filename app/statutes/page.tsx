import { sectionMeta } from "@/lib/meta";
export const metadata = sectionMeta("statutes");
import { Statutes } from "@/components/Reader";
export default function Page() {
  return <Statutes />;
}
