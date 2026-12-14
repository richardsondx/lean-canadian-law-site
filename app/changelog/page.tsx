import { sectionMeta } from "@/lib/meta";
export const metadata = sectionMeta("changelog");
import ChangelogView from "@/components/views/ChangelogView";
export default function Page() { return <ChangelogView />; }
