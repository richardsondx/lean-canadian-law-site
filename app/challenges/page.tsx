import { sectionMeta } from "@/lib/meta";
export const metadata = sectionMeta("challenges");
import ChallengesView from "@/components/views/ChallengesView";
export default function Page() { return <ChallengesView />; }
