import { sectionMeta } from "@/lib/meta";
export const metadata = sectionMeta("backers");
import BackersView from "@/components/views/BackersView";
export default function Page() { return <BackersView />; }
