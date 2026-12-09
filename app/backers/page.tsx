import type { Metadata } from "next";
import BackersView from "@/components/views/BackersView";
import { pageMeta } from "@/lib/meta";
export const metadata: Metadata = pageMeta("/backers", "TokenFuel Backers · Lean Canadian Law", "Everyone who has given compute to this project through TokenFuel, listed one contribution at a time, newest first. Money given there can only become tokens for the agents.");
export default function Page() { return <BackersView />; }
