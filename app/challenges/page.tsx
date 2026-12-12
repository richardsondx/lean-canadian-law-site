import type { Metadata } from "next";
import ChallengesView from "@/components/views/ChallengesView";
import { pageMeta } from "@/lib/meta";
export const metadata: Metadata = pageMeta("/challenges", "Challenges · Lean Canadian Law", "The challenges a sponsor can name: blocks whose rules still need writing, and written blocks waiting to be lifted into logic, plus the record of finished challenges.");
export default function Page() { return <ChallengesView />; }
