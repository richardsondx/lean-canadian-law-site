import type { Metadata } from "next";
import SponsorsView from "@/components/views/SponsorsView";
import { pageMeta } from "@/lib/meta";
export const metadata: Metadata = pageMeta("/sponsors", "Sponsors · Lean Canadian Law", "Five tiers, from a $250 one-time Backer gift to a $100,000 a year Strategic Partner. Sponsors pay for hosting, compute, and the hours spent checking and building. No tier buys a say over a verdict.");
export default function Page() { return <SponsorsView />; }
