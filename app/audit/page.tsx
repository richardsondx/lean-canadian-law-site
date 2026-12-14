import { sectionMeta } from "@/lib/meta";
export const metadata = sectionMeta("audit");
import { Audit } from "@/components/Reader";
export default function Page() {
  return <Audit />;
}
