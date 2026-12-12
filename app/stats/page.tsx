import type { Metadata } from "next";
import StatsView from "@/components/views/StatsView";
import { pageMeta } from "@/lib/meta";
export const metadata: Metadata = pageMeta("/stats", "Stats · Lean Canadian Law", "The work in numbers: how much of the law is in Lean, how much of the rules is written, and what the checking itself has found in the law, the references that point nowhere, the duplicate section numbers, and the places where English and French differ.");
export default function Page() { return <StatsView />; }
