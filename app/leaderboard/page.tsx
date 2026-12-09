import type { Metadata } from "next";
import LeaderboardView from "@/components/views/LeaderboardView";
import { pageMeta } from "@/lib/meta";
export const metadata: Metadata = pageMeta("/leaderboard", "Leaderboard · Lean Canadian Law", "Contributors ranked by blocks checked first, then by checks they ran on other people's blocks, then by rules written. The number of pull requests never counts.");
export default function Page() { return <LeaderboardView />; }
