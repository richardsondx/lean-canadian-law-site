import type { Metadata } from "next";
import ContributorsView from "@/components/views/ContributorsView";
import { pageMeta } from "@/lib/meta";
export const metadata: Metadata = pageMeta("/contributors", "Contributors · Lean Canadian Law", "Every person who has sent work to the project, what they have landed, and what they have in flight. The leaderboard is one section of this page.");
export default function Page() { return <ContributorsView />; }
