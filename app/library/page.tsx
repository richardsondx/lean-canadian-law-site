import { sectionMeta } from "@/lib/meta";
export const metadata = sectionMeta("library");
import { Library } from "@/components/Reader";
export default function Page() {
  return <Library />;
}
