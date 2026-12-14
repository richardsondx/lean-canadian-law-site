import { sectionMeta } from "@/lib/meta";
export const metadata = sectionMeta("findings");
import FindingsView from "@/components/views/FindingsView";
export default function Page() { return <FindingsView />; }
