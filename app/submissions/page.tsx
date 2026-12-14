import { sectionMeta } from "@/lib/meta";
export const metadata = sectionMeta("submissions");
import SubmissionsView from "@/components/views/SubmissionsView";
export default function Page() { return <SubmissionsView />; }
