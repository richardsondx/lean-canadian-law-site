import { sectionMeta } from "@/lib/meta";
export const metadata = sectionMeta("home");
import HomeView from "@/components/views/HomeView";
export default function Page() { return <HomeView />; }
