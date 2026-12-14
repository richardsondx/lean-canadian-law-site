import { sectionMeta } from "@/lib/meta";
export const metadata = sectionMeta("contributors");
import ContributorsView from "@/components/views/ContributorsView";
export default function Page() { return <ContributorsView />; }
